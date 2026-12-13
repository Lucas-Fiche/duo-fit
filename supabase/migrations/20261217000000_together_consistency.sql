-- =====================================================================
-- DuoFit — Treino Junto consistente entre os dois (issue #2)
--
-- Antes: o parceiro A registrava Musculação como treino individual e,
-- depois, o parceiro B registrava a mesma Musculação marcando "Treinamos
-- juntos hoje?". O banco aceitava e o bônus entrava.
--
-- Agora o check-in é recusado quando a mesma atividade, no mesmo dia, já
-- está registrada pelo parceiro com o valor oposto do toggle (nos dois
-- sentidos: solo × junto e junto × solo).
--
-- O bônus de Treino Junto já não duplicava: get_coop_progress conta 1x por
-- DIA para o casal (count distinct local_date), mesmo com os dois marcando.
--
-- Recria só a função do trigger (o trigger check_ins_validate continua o
-- mesmo). Pode ser rodada mais de uma vez sem erro.
-- =====================================================================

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
    -- Trava a linha do membro para serializar o uso de cartas
    -- (evita gastar a mesma carta em duas abas ao mesmo tempo).
    perform 1 from public.challenge_members
    where challenge_id = new.challenge_id and user_id = new.user_id
    for update;

    if exists (
      select 1 from public.check_ins
      where challenge_id = new.challenge_id and user_id = new.user_id
        and kind = 'activity' and is_workout and local_date = v_today
    ) then
      raise exception 'Você já treinou hoje — guarde sua carta!' using errcode = 'P0001';
    end if;

    select count(*) into v_used from public.check_ins
    where challenge_id = new.challenge_id and user_id = new.user_id
      and kind = 'day_off' and refunded_at is null;

    if v_used >= v_ch.immunity_cards_per_person then
      raise exception 'Você não tem mais cartas de imunidade' using errcode = 'P0001';
    end if;

    new.points           := 0;
    new.is_workout       := false;
    new.trained_together := false;
  end if;

  return new;
end;
$$;

notify pgrst, 'reload schema';
