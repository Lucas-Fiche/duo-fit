-- =====================================================================
-- DuoFit — Meta de Água (garrafinhas)
--
-- 1. A meta diária de cada pessoa vem da PESAGEM SEMANAL (weight_logs, que
--    já é privada): último peso do desafio × 35 ml, arredondado para 500 ml
--    e limitado a 1–6 L. Sem pesagem registrada (ou desafio sem pesagem
--    semanal): 2 L.
-- 2. activities.is_water: atividade com o ícone de gota (droplet) é Meta de
--    Água. Coluna calculada: já vale para os desafios atuais.
-- 3. check_ins.water_ml: quanto a pessoa bebeu (só em atividade de água).
-- 4. Validação no banco: check-in de água NÃO tem foto e só entra com
--    water_ml >= meta da pessoa (100% ou nada).
--
-- Pode ser rodada mais de uma vez sem erro, inclusive por cima da versão
-- anterior desta migration (que guardava peso e meta no perfil): o que
-- sobrou dela é removido abaixo.
-- =====================================================================

-- 0. Limpeza da versão anterior (peso em tabela própria e meta manual) ---
drop table if exists public.private_profiles;
alter table public.profiles drop constraint if exists profiles_water_goal_range;
alter table public.profiles drop column if exists water_goal_ml;

-- 1. Meta diária pela pesagem ------------------------------------------
-- Uso interno (trigger do check-in). Não fica liberada para o app: com ela
-- daria para deduzir a faixa de peso do parceiro. O app faz a mesma conta
-- com as próprias pesagens (src/constants/water.ts).
create or replace function public.water_goal_ml(p_challenge_id uuid, p_user_id uuid)
returns integer
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_weight numeric;
begin
  select w.weight_kg into v_weight
  from public.weight_logs w
  join public.challenges c on c.id = w.challenge_id
  where w.challenge_id = p_challenge_id
    and w.user_id = p_user_id
    and c.weekly_weight_enabled
  order by w.week_number desc
  limit 1;

  if v_weight is null then
    return 2000;
  end if;
  return least(6000, greatest(1000, (round(v_weight * 35 / 500) * 500)::int));
end;
$$;

revoke all on function public.water_goal_ml(uuid, uuid) from public, anon, authenticated;

-- 2. Atividade de água = ícone de gota ---------------------------------
alter table public.activities
  add column if not exists is_water boolean generated always as (icon = 'droplet') stored;

-- 3. Quanto bebeu ------------------------------------------------------
alter table public.check_ins add column if not exists water_ml integer;
alter table public.check_ins drop constraint if exists check_ins_water_range;
alter table public.check_ins add constraint check_ins_water_range
  check (water_ml is null or (kind = 'activity' and water_ml between 500 and 10000));

-- 4. Validação do check-in (mesma função da migration 20261220, com o
--    bloco da água no lugar da exigência de foto e water_ml no Day Off).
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
    new.water_ml         := null;
  end if;

  return new;
end;
$$;

notify pgrst, 'reload schema';
