-- =====================================================================
-- DuoFit — Cancelar desafio em andamento + push de reações
--
-- 1. Qualquer um dos dois pode cancelar o desafio ativo (tela Regras).
--    Para evitar engano, a pessoa digita "cancelar desafio" e o banco
--    confere o texto de novo. O desafio vira "cancelled" (some da Home,
--    do Histórico e do resultado), o banco guarda quem cancelou e quando,
--    e o parceiro recebe uma notificação. Check-in em desafio cancelado
--    passa a dizer "Este desafio foi cancelado".
-- 2. Quando alguém reage a um check-in, o autor recebe uma notificação
--    (pode desligar em Perfil → "Reações nos meus treinos").
--
-- Pode ser rodada mais de uma vez sem erro.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Cancelar desafio em andamento
-- ---------------------------------------------------------------------
alter table public.challenges
  add column if not exists cancelled_at timestamptz,
  add column if not exists cancelled_by uuid references public.profiles (id) on delete set null;

create or replace function public.cancel_active_challenge(p_challenge_id uuid, p_confirmation text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_ch      public.challenges;
  v_partner uuid;
  v_name    text;
begin
  if auth.uid() is null then
    raise exception 'Faça login para cancelar o desafio' using errcode = '42501';
  end if;

  -- Mesma regra do app: ignora maiúsculas e espaços sobrando.
  if lower(regexp_replace(trim(coalesce(p_confirmation, '')), '\s+', ' ', 'g')) <> 'cancelar desafio' then
    raise exception 'Digite "cancelar desafio" para confirmar' using errcode = 'P0001';
  end if;

  -- Trava a linha: se os dois cancelarem juntos, o segundo vê o primeiro.
  select * into v_ch from public.challenges where id = p_challenge_id for update;
  if not found or not exists (
    select 1 from public.challenge_members
    where challenge_id = p_challenge_id and user_id = auth.uid()
  ) then
    raise exception 'Você não participa deste desafio' using errcode = 'P0001';
  end if;

  if v_ch.status <> 'active' then
    raise exception 'Este desafio não está em andamento' using errcode = 'P0001';
  end if;
  if v_ch.end_date < (now() at time zone v_ch.timezone)::date then
    raise exception 'Este desafio já terminou' using errcode = 'P0001';
  end if;

  update public.challenges
     set status = 'cancelled', cancelled_at = now(), cancelled_by = auth.uid()
   where id = p_challenge_id;

  -- Avisa o parceiro (sempre: não depende das preferências de notificação).
  select user_id into v_partner from public.challenge_members
  where challenge_id = p_challenge_id and user_id <> auth.uid();
  select split_part(display_name, ' ', 1) into v_name from public.profiles where id = auth.uid();

  if v_partner is not null then
    perform private.send_push(jsonb_build_array(jsonb_build_object(
      'user_id', v_partner,
      'title',   format('❌ %s cancelou o desafio', v_name),
      'body',    format('"%s" foi encerrado. Que tal começar um novo?', v_ch.name),
      'url',     '/lobby',
      'tag',     'cancel-' || p_challenge_id
    )));
  end if;
end;
$$;


-- Check-in num desafio cancelado ganha mensagem própria (antes caía em
-- "aguardando o parceiro"). Mesma função da migration anterior
-- (20261219000000_day_off_messages), com só esse "if" a mais.
create or replace function public.check_ins_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_ch     public.challenges;
  v_act    public.activities;
  v_today  date;
  v_used   int;
  v_partner_together boolean;
begin
  select * into v_ch from public.challenges where id = new.challenge_id;
  if not found or not exists (
    select 1 from public.challenge_members
    where challenge_id = new.challenge_id and user_id = new.user_id
  ) then
    raise exception 'Você não participa deste desafio' using errcode = 'P0001';
  end if;

  if v_ch.status = 'cancelled' then
    raise exception 'Este desafio foi cancelado' using errcode = 'P0001';
  end if;
  if v_ch.status <> 'active' then
    raise exception 'O desafio ainda não começou: aguardando o parceiro entrar' using errcode = 'P0001';
  end if;

  v_today := (now() at time zone v_ch.timezone)::date;
  if v_today < v_ch.start_date then
    raise exception 'O desafio começa em %', to_char(v_ch.start_date, 'DD/MM/YYYY') using errcode = 'P0001';
  end if;
  if v_today > v_ch.end_date then
    raise exception 'Este desafio já terminou' using errcode = 'P0001';
  end if;

  -- O cliente não escolhe data, horário nem estorno.
  new.local_date  := v_today;
  new.created_at  := now();
  new.refunded_at := null;

  if new.kind = 'activity' then
    select * into v_act from public.activities
    where id = new.activity_id and challenge_id = new.challenge_id;
    if not found then
      raise exception 'Atividade inválida para este desafio' using errcode = 'P0001';
    end if;

    if v_act.proof <> 'none' and new.photo_path is null then
      raise exception 'Esta atividade exige foto de comprovação' using errcode = 'P0001';
    end if;
    -- A foto precisa estar na pasta do próprio usuário dentro do desafio.
    if new.photo_path is not null
       and new.photo_path not like new.challenge_id::text || '/' || new.user_id::text || '/%' then
      raise exception 'Caminho de foto inválido' using errcode = 'P0001';
    end if;

    new.points           := v_act.points;              -- snapshot dos pontos
    new.is_workout       := v_act.counts_as_workout;
    new.trained_together := new.trained_together and v_act.counts_as_workout;

    -- Issue #3: nível de esforço só em atividade que conta como treino.
    -- Nos hábitos (Dieta, Água…) ele é sempre gravado como null.
    if v_act.counts_as_workout then
      if new.effort is null then
        raise exception 'Informe o nível de esforço do treino' using errcode = 'P0001';
      end if;
    else
      new.effort := null;
    end if;

    -- Issue #2: a mesma atividade, no mesmo dia, não pode ser "solo" para
    -- um e "junto" para o outro. Vale só para atividades que contam como
    -- treino (as únicas com o toggle "Treinamos juntos hoje?").
    if new.is_workout then
      -- Fila por desafio + atividade + dia: se os dois publicarem ao mesmo
      -- tempo, o segundo espera o primeiro terminar e já enxerga o registro.
      perform pg_advisory_xact_lock(
        hashtext(new.challenge_id::text || ':' || new.activity_id::text || ':' || v_today::text)
      );

      select ci.trained_together into v_partner_together
      from public.check_ins ci
      where ci.challenge_id = new.challenge_id
        and ci.user_id <> new.user_id
        and ci.kind = 'activity'
        and ci.activity_id = new.activity_id
        and ci.local_date = v_today;

      if found and v_partner_together <> new.trained_together then
        if v_partner_together then
          raise exception 'Seu parceiro registrou esta atividade como treino junto hoje. Marque "Treinamos juntos hoje?" para publicar.'
            using errcode = 'P0001';
        else
          raise exception 'Seu parceiro já registrou esta atividade como treino individual hoje, então não dá para marcar como treino junto.'
            using errcode = 'P0001';
        end if;
      end if;
    end if;

  else -- day_off
    -- Trava a linha do membro para serializar o uso de Days Off
    -- (evita gastar o mesmo Day Off em duas abas ao mesmo tempo).
    perform 1 from public.challenge_members
    where challenge_id = new.challenge_id and user_id = new.user_id
    for update;

    if exists (
      select 1 from public.check_ins
      where challenge_id = new.challenge_id and user_id = new.user_id
        and kind = 'activity' and is_workout and local_date = v_today
    ) then
      raise exception 'Você já treinou hoje — guarde seu Day Off!' using errcode = 'P0001';
    end if;

    select count(*) into v_used from public.check_ins
    where challenge_id = new.challenge_id and user_id = new.user_id
      and kind = 'day_off' and refunded_at is null;

    if v_used >= v_ch.immunity_cards_per_person then
      raise exception 'Você não tem mais Days Off' using errcode = 'P0001';
    end if;

    new.points           := 0;
    new.is_workout       := false;
    new.trained_together := false;
  end if;

  return new;
end;
$$;


-- ---------------------------------------------------------------------
-- 2. Push de reações
-- ---------------------------------------------------------------------
alter table public.profiles
  add column if not exists notify_reactions boolean not null default true;

grant update (notify_reactions) on public.profiles to authenticated;

create or replace function private.notify_reaction()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_author   uuid;
  v_status   public.challenge_status;
  v_tz       text;
  v_date     date;
  v_activity text;
  v_name     text;
  v_when     text;
begin
  select ci.user_id, c.status, c.timezone, ci.local_date, a.name
    into v_author, v_status, v_tz, v_date, v_activity
  from public.check_ins ci
  join public.challenges c on c.id = ci.challenge_id
  left join public.activities a on a.id = ci.activity_id
  where ci.id = new.check_in_id;

  -- Ninguém é avisado da própria reação, nem em desafio cancelado.
  if v_author is null or v_author = new.user_id or v_status <> 'active' then
    return null;
  end if;
  if not exists (select 1 from public.profiles where id = v_author and notify_reactions) then
    return null;
  end if;

  select split_part(display_name, ' ', 1) into v_name from public.profiles where id = new.user_id;

  v_when := case (now() at time zone v_tz)::date - v_date
              when 0 then 'de hoje'
              when 1 then 'de ontem'
              else 'de ' || to_char(v_date, 'DD/MM')
            end;

  perform private.send_push(jsonb_build_array(jsonb_build_object(
    'user_id', v_author,
    'title',   format('%s %s reagiu ao seu treino!', new.emoji, v_name),
    'body',    format('%s %s. Toque para ver no Diário.', coalesce(v_activity, 'Check-in'), v_when),
    'url',     '/diario?filtro=meus',
    -- Mesma tag por check-in: várias reações seguidas viram uma só no celular.
    'tag',     'reaction-' || new.check_in_id
  )));
  return null;
end;
$$;

drop trigger if exists reactions_notify on public.reactions;
create trigger reactions_notify
  after insert on public.reactions
  for each row execute function private.notify_reaction();


-- ---------------------------------------------------------------------
-- 3. Permissões
-- ---------------------------------------------------------------------
revoke execute on function
  public.cancel_active_challenge(uuid, text),
  private.notify_reaction()
from public, anon, authenticated;

grant execute on function public.cancel_active_challenge(uuid, text) to authenticated;

notify pgrst, 'reload schema';
