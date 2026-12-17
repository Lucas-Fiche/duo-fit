-- =====================================================================
-- DuoFit — Treino junto vale para os dois
--
-- Antes: quando os dois treinavam juntos, cada um publicava o próprio
-- check-in (e o toggle "Treinamos juntos" ficava travado no valor do
-- primeiro).
--
-- Agora: quem publica um treino com "Treinamos juntos hoje?" já registra
-- o treino do parceiro também. O banco cria na hora o check-in do
-- parceiro (mesma categoria, modalidade, foto e esforço), marcado com
-- source_check_in_id = check-in original:
--   - Placar Competitivo: o parceiro pontua pelas regras do dia DELE (se
--     já pontuou na categoria hoje, a cópia vale 0 no placar e soma na
--     Meta do Casal).
--   - Meta do Casal: soma os pontos dos dois + bônus de Treino Junto (1x
--     por dia), o mesmo total de quando cada um publicava o seu.
--   - Sequência e Day Off: conta como treino do parceiro (o trigger de
--     estorno roda também na cópia).
--   - Se o parceiro já registrou essa modalidade hoje, não há cópia.
-- O Diário mostra só o original (um card para os dois).
-- Check-ins antigos não mudam. Pode ser rodada mais de uma vez sem erro.
-- =====================================================================

-- 1. Coluna da cópia --------------------------------------------------
alter table public.check_ins
  add column if not exists source_check_in_id uuid references public.check_ins (id) on delete cascade;

-- No máximo uma cópia por check-in, e só de treino junto.
create unique index if not exists check_ins_one_mirror_per_source
  on public.check_ins (source_check_in_id) where source_check_in_id is not null;

alter table public.check_ins drop constraint if exists check_ins_mirror_together;
alter table public.check_ins add constraint check_ins_mirror_together
  check (source_check_in_id is null or (kind = 'activity' and trained_together));

-- 2. Validação do check-in --------------------------------------------
-- Igual à migration 20261225000000_activity_categories.sql, mais:
--   - a cópia só é aceita quando vem do trigger (duofit.mirror_of);
--   - a cópia pode usar a foto de quem publicou;
--   - treino junto trava o dia dos dois, na mesma ordem.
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
  v_goal   int;
  v_partner uuid;
  v_source  public.check_ins;
begin
  -- Cópia do treino junto (feita pelo trigger depois do check-in do
  -- parceiro): só vale se veio de lá. O app não consegue criar uma.
  if new.source_check_in_id is not null then
    if coalesce(current_setting('duofit.mirror_of', true), '') <> new.source_check_in_id::text then
      raise exception 'Check-in inválido' using errcode = 'P0001';
    end if;
    select * into v_source from public.check_ins where id = new.source_check_in_id;
  end if;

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

  -- O cliente não escolhe data, horário, estorno nem pontos.
  new.local_date  := v_today;
  new.created_at  := now();
  new.refunded_at := null;

  if new.kind = 'activity' then
    select * into v_act from public.activities
    where id = new.activity_id and challenge_id = new.challenge_id;
    if not found then
      raise exception 'Atividade inválida para este desafio' using errcode = 'P0001';
    end if;

    -- Modalidade: escolhida pela pessoa nas categorias de treino; nos
    -- hábitos e nas atividades antigas é o próprio nome da atividade.
    if v_act.category_key in ('forca', 'cardio', 'esportes', 'corpo-mente') then
      new.modality_name := nullif(btrim(new.modality_name), '');
      if new.modality_name is null then
        raise exception 'Escolha a modalidade do treino' using errcode = 'P0001';
      end if;
      if char_length(new.modality_name) > 40 then
        raise exception 'O nome da atividade pode ter no máximo 40 letras' using errcode = 'P0001';
      end if;
    else
      new.modality_name := v_act.name;
    end if;

    -- Meta de Água: sem foto; o que vale é bater a meta do dia (pela pesagem).
    if v_act.is_water then
      new.photo_path := null;
      v_goal := public.water_goal_ml(new.challenge_id, new.user_id);
      if new.water_ml is null or new.water_ml < v_goal then
        raise exception 'Bata sua meta de água (% L) para registrar o check-in',
          replace(to_char(v_goal / 1000.0, 'FM990.0'), '.', ',')
          using errcode = 'P0001';
      end if;
    else
      new.water_ml := null;
      if v_act.proof <> 'none' and new.photo_path is null then
        raise exception 'Esta atividade exige foto de comprovação' using errcode = 'P0001';
      end if;
    end if;
    -- A foto precisa estar na pasta do próprio usuário dentro do desafio
    -- (a cópia do treino junto usa a foto de quem publicou).
    if new.photo_path is not null
       and not (v_source.id is not null and new.photo_path is not distinct from v_source.photo_path)
       and new.photo_path not like new.challenge_id::text || '/' || new.user_id::text || '/%' then
      raise exception 'Caminho de foto inválido' using errcode = 'P0001';
    end if;

    new.points           := v_act.points;              -- Meta do Casal: sempre soma
    new.is_workout       := v_act.counts_as_workout;
    new.trained_together := new.trained_together and v_act.counts_as_workout;

    -- Nível de esforço só em atividade que conta como treino.
    if v_act.counts_as_workout then
      if new.effort is null then
        raise exception 'Informe o nível de esforço do treino' using errcode = 'P0001';
      end if;
    else
      new.effort := null;
    end if;

    -- Treino junto também grava o check-in do parceiro (trigger depois do
    -- insert), então trava o dia dos dois, sempre na mesma ordem: se os
    -- dois publicarem treinos juntos ao mesmo tempo, um espera o outro em
    -- vez de travarem um ao outro.
    if new.trained_together then
      select user_id into v_partner from public.challenge_members
      where challenge_id = new.challenge_id and user_id <> new.user_id;
      if v_partner is not null then
        perform pg_advisory_xact_lock(hashtext('checkin:' || least(new.user_id, v_partner)::text || ':' || v_today::text));
        perform pg_advisory_xact_lock(hashtext('checkin:' || greatest(new.user_id, v_partner)::text || ':' || v_today::text));
      end if;
    end if;

    -- Fila por pessoa + dia: dois check-ins publicados ao mesmo tempo pela
    -- mesma pessoa são gravados um depois do outro, e o segundo já enxerga
    -- o primeiro (limite da modalidade e X1 sempre certos).
    perform pg_advisory_xact_lock(hashtext('checkin:' || new.user_id::text || ':' || v_today::text));

    if exists (
      select 1 from public.check_ins ci
      where ci.user_id = new.user_id
        and ci.kind = 'activity'
        and ci.activity_id = new.activity_id
        and lower(ci.modality_name) = lower(new.modality_name)
        and ci.local_date = v_today
    ) then
      raise exception 'Você já registrou % hoje', new.modality_name using errcode = 'P0001';
    end if;

    -- X1: só o 1º check-in da categoria no dia pontua no placar competitivo.
    if exists (
      select 1 from public.check_ins ci
      where ci.user_id = new.user_id
        and ci.kind = 'activity'
        and ci.activity_id = new.activity_id
        and ci.local_date = v_today
    ) then
      new.competitive_points := 0;
    else
      new.competitive_points := v_act.points;
    end if;

    -- A mesma modalidade, no mesmo dia, não pode ser "solo" para um e
    -- "junto" para o outro (só treinos têm o toggle "Treinamos juntos").
    if new.is_workout then
      -- Fila por desafio + modalidade + dia: se os dois publicarem ao mesmo
      -- tempo, o segundo espera o primeiro terminar e já enxerga o registro.
      perform pg_advisory_xact_lock(hashtext(
        new.challenge_id::text || ':' || new.activity_id::text || ':' || lower(new.modality_name) || ':' || v_today::text
      ));

      select ci.trained_together into v_partner_together
      from public.check_ins ci
      where ci.challenge_id = new.challenge_id
        and ci.user_id <> new.user_id
        and ci.kind = 'activity'
        and ci.activity_id = new.activity_id
        and lower(ci.modality_name) = lower(new.modality_name)
        and ci.local_date = v_today;

      if found and v_partner_together <> new.trained_together then
        if v_partner_together then
          raise exception 'Seu parceiro registrou % como treino junto hoje. Marque "Treinamos juntos hoje?" para publicar.', new.modality_name
            using errcode = 'P0001';
        else
          raise exception 'Seu parceiro já registrou % como treino individual hoje, então não dá para marcar como treino junto.', new.modality_name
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

    new.points             := 0;
    new.competitive_points := 0;
    new.is_workout         := false;
    new.trained_together   := false;
    new.water_ml           := null;
    new.modality_name      := null;
    new.source_check_in_id := null;
  end if;

  return new;
end;
$$;

-- 3. Cópia do treino junto para o parceiro ------------------------------
create or replace function private.mirror_together_check_in()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_partner uuid;
begin
  -- Só o original de um treino junto (a cópia não gera outra cópia).
  if new.kind <> 'activity' or not new.trained_together or new.source_check_in_id is not null then
    return null;
  end if;

  select user_id into v_partner from public.challenge_members
  where challenge_id = new.challenge_id and user_id <> new.user_id;
  if v_partner is null then
    return null;
  end if;

  -- O parceiro já registrou essa modalidade hoje: o dele vale.
  if exists (
    select 1 from public.check_ins ci
    where ci.user_id = v_partner
      and ci.kind = 'activity'
      and ci.activity_id = new.activity_id
      and lower(ci.modality_name) = lower(new.modality_name)
      and ci.local_date = new.local_date
  ) then
    return null;
  end if;

  -- Sinal para a validação aceitar esta cópia (vale só nesta transação).
  perform set_config('duofit.mirror_of', new.id::text, true);
  begin
    insert into public.check_ins (
      challenge_id, user_id, kind, activity_id, modality_name,
      trained_together, effort, photo_path, source_check_in_id
    ) values (
      new.challenge_id, v_partner, 'activity', new.activity_id, new.modality_name,
      true, new.effort, new.photo_path, new.id
    );
  exception when unique_violation then
    null; -- corrida rara: o parceiro registrou a mesma modalidade agora
  end;
  perform set_config('duofit.mirror_of', '', true);
  return null;
end;
$$;

revoke all on function private.mirror_together_check_in() from public;

-- Nome começa com "together": roda depois do push e do estorno do Day Off
-- (triggers AFTER rodam em ordem alfabética).
drop trigger if exists together_mirror on public.check_ins;
drop trigger if exists check_ins_together_mirror on public.check_ins;
create trigger check_ins_together_mirror
  after insert on public.check_ins
  for each row execute function private.mirror_together_check_in();

-- 4. Push para o parceiro -----------------------------------------------
-- A cópia não avisa ninguém (quem publicou já sabe). O original de um
-- treino junto avisa que contou para o parceiro também.
create or replace function private.notify_partner_check_in()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_partner  uuid;
  v_name     text;
  v_activity text;
  v_points   text;
begin
  if new.kind <> 'activity' or new.source_check_in_id is not null then
    return null;
  end if;

  select m.user_id into v_partner
  from public.challenge_members m
  join public.profiles p on p.id = m.user_id
  where m.challenge_id = new.challenge_id
    and m.user_id <> new.user_id
    and p.notify_partner_checkin;

  if v_partner is null then
    return null;
  end if;

  select split_part(display_name, ' ', 1) into v_name from public.profiles where id = new.user_id;
  v_activity := coalesce(new.modality_name, (select name from public.activities where id = new.activity_id));

  if new.trained_together then
    perform private.send_push(jsonb_build_array(jsonb_build_object(
      'user_id', v_partner,
      'title',   format('🤝 %s registrou o treino de vocês!', v_name),
      'body',    format('%s junto com você • já contou para você também 💪', v_activity),
      'url',     '/diario?filtro=juntos',
      'tag',     'checkin-' || new.id
    )));
    return null;
  end if;

  v_points := private.format_points(new.points);
  if new.competitive_points = 0 and new.points > 0 then
    v_points := v_points || ' para a Meta do Casal';
  end if;

  perform private.send_push(jsonb_build_array(jsonb_build_object(
    'user_id', v_partner,
    'title',   format('💪 %s fez check-in!', v_name),
    'body',    format('%s • %s. Toque para reagir 👏', v_activity, v_points),
    'url',     '/diario?filtro=parceiro',
    'tag',     'checkin-' || new.id
  )));
  return null;
end;
$$;

notify pgrst, 'reload schema';
