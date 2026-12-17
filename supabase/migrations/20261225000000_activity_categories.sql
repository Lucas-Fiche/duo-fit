-- =====================================================================
-- DuoFit — Atividades por Categorias
--
-- Antes: o casal escolhia até 12 atividades soltas, cada uma 1x por dia,
-- e os mesmos pontos valiam para o X1 e para a Meta do Casal.
--
-- Agora:
-- 1. activities.category_key: cada linha do desafio é uma CATEGORIA de
--    treino (forca, cardio, esportes, corpo-mente) ou um HÁBITO (agua,
--    dieta). Nome, ícone e comprovação vêm da categoria (o casal só
--    escolhe os pontos ao criar o desafio). Linhas antigas ficam com
--    category_key null: cada uma é uma "categoria de uma modalidade só".
-- 2. check_ins.modality_name: a modalidade feita (ex.: "Funcional", ou o
--    texto de "Outra atividade"). Em hábitos e atividades antigas é o
--    próprio nome da atividade.
-- 3. check_ins.competitive_points: quanto o check-in vale no X1. Só o 1º
--    check-in da categoria no dia pontua no X1; os seguintes valem 0 no X1
--    e continuam somando `points` inteiro para a Meta do Casal.
-- 4. Cada pessoa registra cada MODALIDADE no máximo 1x por dia (Água e
--    Dieta: 1x por dia, como antes).
-- 5. "Treinamos juntos" é conferido por modalidade: se um fez Pilates
--    sozinho, o outro não pode marcar Pilates como treino junto no mesmo dia.
--
-- Check-ins antigos: competitive_points = points e modality_name = nome
-- da atividade, então nenhum placar antigo muda.
-- Pode ser rodada mais de uma vez sem erro.
-- =====================================================================

-- 1. Categoria da atividade -------------------------------------------
alter table public.activities add column if not exists category_key text;

alter table public.activities drop constraint if exists activities_category_key_check;
alter table public.activities add constraint activities_category_key_check
  check (category_key is null or category_key in ('forca', 'cardio', 'esportes', 'corpo-mente', 'agua', 'dieta'));

-- Cada categoria aparece no máximo 1x por desafio.
create unique index if not exists activities_one_category_per_challenge
  on public.activities (challenge_id, category_key) where category_key is not null;

-- 2. Modalidade e pontos do X1 no check-in ------------------------------
alter table public.check_ins add column if not exists modality_name text;
alter table public.check_ins add column if not exists competitive_points numeric(4,1) not null default 0;

alter table public.check_ins drop constraint if exists check_ins_modality_name_length;
alter table public.check_ins add constraint check_ins_modality_name_length
  check (modality_name is null or char_length(modality_name) between 1 and 40);

-- Dados antigos: modalidade = nome da atividade; X1 = pontos de sempre.
-- (O "where" deixa a migration segura para rodar de novo.)
update public.check_ins ci
set modality_name = a.name
from public.activities a
where a.id = ci.activity_id
  and ci.kind = 'activity'
  and ci.modality_name is null;

update public.check_ins
set competitive_points = points
where kind = 'activity' and competitive_points = 0 and points > 0
  and not exists (
    -- Só linhas de antes desta migration: nelas cada atividade aparecia
    -- 1x por dia, então todas pontuavam no X1.
    select 1 from public.check_ins later
    where later.user_id = check_ins.user_id
      and later.activity_id = check_ins.activity_id
      and later.local_date = check_ins.local_date
      and later.kind = 'activity'
      and later.id <> check_ins.id
  );

-- 3. Limite diário: 1x por MODALIDADE por pessoa ------------------------
-- Substitui o antigo "1x por atividade". Em hábitos e atividades antigas
-- a modalidade é o nome da atividade, então para eles nada muda.
drop index if exists public.check_ins_one_activity_per_day;
create unique index if not exists check_ins_one_modality_per_day
  on public.check_ins (user_id, activity_id, lower(modality_name), local_date)
  where kind = 'activity';

-- 4. Validação do check-in ---------------------------------------------
-- Mesma função da migration 20261223 (água), com:
--   - modalidade obrigatória nas categorias de treino;
--   - X1 só no 1º check-in da categoria no dia;
--   - "Treinamos juntos" conferido por modalidade.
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
    -- A foto precisa estar na pasta do próprio usuário dentro do desafio.
    if new.photo_path is not null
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
  end if;

  return new;
end;
$$;

-- 5. Criar desafio: categorias vêm prontas do banco ----------------------
-- Para itens com category_key, o banco define nome, ícone, comprovação e
-- "conta como treino" (o casal não muda a comprovação); do app vêm só os
-- pontos. Itens sem category_key (app antigo em cache) seguem como antes.
-- Depois de criado, ninguém altera pontos: activities não tem UPDATE.
create or replace function public.create_challenge(
  p_name                text,
  p_start_date          date,
  p_duration_days       int,
  p_coop_goal_pts       numeric,
  p_together_bonus_pts  numeric,
  p_immunity_cards      smallint,
  p_weekly_weight       boolean,
  p_x1_reward           jsonb,
  p_coop_reward         jsonb,
  p_activities          jsonb
)
returns public.challenges
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_challenge public.challenges;
begin
  if v_uid is null then
    raise exception 'Não autenticado' using errcode = '28000';
  end if;
  if public.has_ongoing_challenge(v_uid) then
    raise exception 'Você já participa de um desafio em andamento' using errcode = 'P0001';
  end if;
  if p_start_date < (now() at time zone 'America/Sao_Paulo')::date then
    raise exception 'A data de início não pode estar no passado' using errcode = 'P0001';
  end if;
  if coalesce(jsonb_array_length(p_activities), 0) = 0 then
    raise exception 'Adicione ao menos uma atividade ao catálogo' using errcode = 'P0001';
  end if;

  insert into public.challenges (
    name, start_date, duration_days, coop_goal_pts, together_bonus_pts,
    immunity_cards_per_person, weekly_weight_enabled, invite_code, created_by
  ) values (
    p_name, p_start_date, p_duration_days, p_coop_goal_pts, p_together_bonus_pts,
    p_immunity_cards, p_weekly_weight, public.generate_invite_code(), v_uid
  )
  returning * into v_challenge;

  -- Quem cria é Coral; quem entra pelo convite é Turquesa.
  insert into public.challenge_members (challenge_id, user_id, color)
  values (v_challenge.id, v_uid, 'coral');

  insert into public.challenge_rewards (challenge_id, kind, emoji, title, is_custom)
  values
    (v_challenge.id, 'x1',   p_x1_reward   ->> 'emoji', p_x1_reward   ->> 'title',
     coalesce((p_x1_reward ->> 'is_custom')::boolean, false)),
    (v_challenge.id, 'coop', p_coop_reward ->> 'emoji', p_coop_reward ->> 'title',
     coalesce((p_coop_reward ->> 'is_custom')::boolean, false));

  insert into public.activities (challenge_id, name, icon, points, proof, counts_as_workout, position, category_key)
  select
    v_challenge.id,
    coalesce(cat.name, a.value ->> 'name'),
    coalesce(cat.icon, a.value ->> 'icon', 'dumbbell'),
    (a.value ->> 'points')::numeric,
    coalesce(cat.proof, a.value ->> 'proof', 'live_photo')::public.proof_type,
    coalesce(cat.counts_as_workout, (a.value ->> 'counts_as_workout')::boolean, true),
    a.ordinality - 1,
    cat.key
  from jsonb_array_elements(p_activities) with ordinality as a(value, ordinality)
  left join (values
    ('forca',       'Força & Academia', 'dumbbell',       'live_photo',     true),
    ('cardio',      'Cardio & Rua',     'person-running', 'live_photo',     true),
    ('esportes',    'Esportes',         'volleyball',     'live_photo',     true),
    ('corpo-mente', 'Corpo & Mente',    'flower-2',       'live_photo',     true),
    ('agua',        'Meta de Água',     'droplet',        'none',           false),
    ('dieta',       'Dieta 100%',       'utensils',       'photo_or_print', false)
  ) as cat(key, name, icon, proof, counts_as_workout)
    on cat.key = a.value ->> 'category_key';

  -- Sem categoria de treino não há streak nem Day Off.
  if not exists (
    select 1 from public.activities where challenge_id = v_challenge.id and counts_as_workout
  ) then
    raise exception 'Ative ao menos uma categoria de treino' using errcode = 'P0001';
  end if;

  return v_challenge;
end;
$$;

-- 6. Placar X1: soma só competitive_points --------------------------------
-- coop_points = tudo que a pessoa somou para a Meta do Casal (fatia dela
-- na barra da meta). O tipo de retorno mudou, por isso o drop.
drop function if exists public.get_scoreboard(uuid);
create function public.get_scoreboard(p_challenge_id uuid)
returns table (
  user_id           uuid,
  display_name      text,
  avatar_url        text,
  color             public.partner_color,
  points            numeric,
  coop_points       numeric,
  current_streak    int,
  best_streak       int,
  cards_left        int,
  trained_today     boolean,
  day_off_today     boolean,
  last_check_in_at  timestamptz
)
language sql stable set search_path = ''
as $$
  with c as (
    select ch.id, ch.immunity_cards_per_person,
           (now() at time zone ch.timezone)::date as today
    from public.challenges ch
    where ch.id = p_challenge_id
  ),
  -- Dia ativo = treino OU carta de imunidade não estornada.
  active_days as (
    select distinct ci.user_id, ci.local_date
    from public.check_ins ci
    where ci.challenge_id = p_challenge_id
      and ((ci.kind = 'activity' and ci.is_workout)
        or (ci.kind = 'day_off'  and ci.refunded_at is null))
  ),
  -- "Gaps and islands": datas consecutivas menos row_number() dão o mesmo
  -- valor (grp); cada grp é uma sequência ininterrupta.
  islands as (
    select ad.user_id, ad.local_date,
           ad.local_date - (row_number() over (partition by ad.user_id order by ad.local_date))::int as grp
    from active_days ad
  ),
  runs as (
    select i.user_id, count(*)::int as len, max(i.local_date) as last_day
    from islands i
    group by i.user_id, i.grp
  ),
  streaks as (
    select r.user_id,
           max(r.len) as best_streak,
           -- Sequência atual: termina hoje ou ontem (hoje ainda pode treinar).
           coalesce(max(r.len) filter (where r.last_day >= (select today from c) - 1), 0) as current_streak
    from runs r
    group by r.user_id
  ),
  agg as (
    select ci.user_id,
           sum(ci.competitive_points) as points,
           sum(ci.points) as coop_points,
           count(*) filter (where ci.kind = 'day_off' and ci.refunded_at is null)::int as cards_used,
           bool_or(ci.kind = 'activity' and ci.is_workout and ci.local_date = (select today from c)) as trained_today,
           bool_or(ci.kind = 'day_off' and ci.refunded_at is null and ci.local_date = (select today from c)) as day_off_today,
           max(ci.created_at) filter (where ci.kind = 'activity') as last_check_in_at
    from public.check_ins ci
    where ci.challenge_id = p_challenge_id
    group by ci.user_id
  )
  select m.user_id, p.display_name, p.avatar_url, m.color,
         coalesce(a.points, 0),
         coalesce(a.coop_points, 0),
         coalesce(s.current_streak, 0),
         coalesce(s.best_streak, 0),
         greatest(c.immunity_cards_per_person - coalesce(a.cards_used, 0), 0)::int,
         coalesce(a.trained_today, false),
         coalesce(a.day_off_today, false),
         a.last_check_in_at
  from public.challenge_members m
  join c on c.id = m.challenge_id
  join public.profiles p on p.id = m.user_id
  left join agg a     on a.user_id = m.user_id
  left join streaks s on s.user_id = m.user_id
  order by m.joined_at;
$$;

revoke execute on function public.get_scoreboard(uuid) from public, anon, authenticated;
grant execute on function public.get_scoreboard(uuid) to authenticated;

-- 7. Estatísticas: atividade favorita = modalidade mais registrada --------
create or replace function public.get_challenge_stats(p_challenge_id uuid)
returns table (
  together_workouts  int,
  best_streak        int,
  favorite_activity  text,
  total_check_ins    int
)
language sql stable set search_path = ''
as $$
  select
    (select count(distinct local_date)::int from public.check_ins
      where challenge_id = p_challenge_id and trained_together),
    (select coalesce(max(s.best_streak), 0) from public.get_scoreboard(p_challenge_id) s),
    (select min(ci.modality_name) from public.check_ins ci
      where ci.challenge_id = p_challenge_id and ci.kind = 'activity'
      group by lower(ci.modality_name)
      order by count(*) desc, lower(ci.modality_name)
      limit 1),
    (select count(*)::int from public.check_ins
      where challenge_id = p_challenge_id and kind = 'activity');
$$;

-- 8. Conquistas: Polivalente conta MODALIDADES diferentes ------------------
-- Mesma função da migration 20261222; só o bloco "modalities" mudou.
create or replace function public.get_achievements(p_challenge_id uuid)
returns table (
  achievement_key  text,
  user_id          uuid,
  progress         numeric,
  target           numeric,
  unlocked_at      timestamptz
)
language sql stable set search_path = ''
as $$
  with c as (
    select ch.id, ch.timezone, ch.coop_goal_pts, ch.together_bonus_pts,
           (now() at time zone ch.timezone)::date as today
    from public.challenges ch
    where ch.id = p_challenge_id
  ),
  members as (
    select cm.user_id from public.challenge_members cm where cm.challenge_id = p_challenge_id
  ),
  ci as (
    select x.* from public.check_ins x where x.challenge_id = p_challenge_id
  ),
  workouts as (
    select w.* from ci w where w.kind = 'activity' and w.is_workout
  ),

  -- Conquistas do casal ------------------------------------------------

  -- Primeiro Treino Juntos: 1º check-in com "treinamos juntos".
  together as (
    select count(*) as n, min(t.created_at) as at from ci t where t.trained_together
  ),

  -- Sintonia Fina: dias em que os dois treinaram. O dia "fecha" no 1º
  -- treino de quem treinou por último.
  first_workout_of_day as (
    select w.user_id, w.local_date, min(w.created_at) as at
    from workouts w
    group by w.user_id, w.local_date
  ),
  sync_days as (
    select f.local_date, max(f.at) as at
    from first_workout_of_day f
    group by f.local_date
    having count(*) = 2
  ),
  sync as (
    select count(*) as n, (array_agg(s.at order by s.at))[7] as at from sync_days s
  ),

  -- Cutucada Eficaz: quem foi cutucado treinou no mesmo dia, depois da cutucada.
  nudge_hits as (
    select min(w.created_at) as at
    from public.nudges n
    join workouts w
      on w.user_id = n.to_user and w.local_date = n.local_date and w.created_at > n.created_at
    where n.challenge_id = p_challenge_id
  ),

  -- Meta Batida: soma acumulada (pontos + bônus de Treino Junto, 1x por dia)
  -- na ordem em que aconteceu; desbloqueia quando passa da meta.
  coop_events as (
    select e.created_at as at, e.points as pts from ci e
    union all
    select min(e.created_at), (select c.together_bonus_pts from c)
    from ci e
    where e.trained_together
    group by e.local_date
  ),
  coop_running as (
    select ev.at, sum(ev.pts) over (order by ev.at rows unbounded preceding) as total
    from coop_events ev
  ),
  goal as (
    select coalesce(sum(ev.pts), 0) as total,
           (select min(r.at) from coop_running r, c where r.total >= c.coop_goal_pts) as at
    from coop_events ev
  ),

  -- Conquistas individuais ---------------------------------------------

  -- Sequências: mesma regra do placar (dia ativo = treino OU Day Off não
  -- estornado). "Gaps and islands": data menos row_number() dá o mesmo
  -- grp para dias seguidos; pos é a posição do dia dentro da sequência.
  active_days as (
    select a.user_id, a.local_date, min(a.created_at) as at
    from ci a
    where (a.kind = 'activity' and a.is_workout) or (a.kind = 'day_off' and a.refunded_at is null)
    group by a.user_id, a.local_date
  ),
  islands as (
    select ad.user_id, ad.local_date, ad.at,
           ad.local_date - (row_number() over (partition by ad.user_id order by ad.local_date))::int as grp
    from active_days ad
  ),
  island_days as (
    select i.user_id, i.at,
           row_number() over (partition by i.user_id, i.grp order by i.local_date) as pos,
           count(*) over (partition by i.user_id, i.grp) as len,
           max(i.local_date) over (partition by i.user_id, i.grp) as last_day
    from islands i
  ),
  streaks as (
    select d.user_id,
           -- Sequência atual: termina hoje ou ontem (hoje ainda dá para treinar).
           coalesce(max(d.len) filter (where d.last_day >= (select c.today from c) - 1), 0) as current_len,
           min(d.at) filter (where d.pos = 7)  as at7,
           min(d.at) filter (where d.pos = 30) as at30
    from island_days d
    group by d.user_id
  ),

  -- Polivalente: 3 MODALIDADES de treino diferentes (Musculação e
  -- Funcional contam como 2, mesmo sendo da mesma categoria).
  modalities as (
    select f.user_id, count(*) as n, (array_agg(f.at order by f.at))[3] as at
    from (
      select w.user_id, lower(coalesce(w.modality_name, w.activity_id::text)) as modality, min(w.created_at) as at
      from workouts w
      group by w.user_id, lower(coalesce(w.modality_name, w.activity_id::text))
    ) f
    group by f.user_id
  ),

  -- Contadores simples por pessoa. (array_agg(...))[N] = momento do N-ésimo.
  per_user as (
    select m.user_id,
           count(x.id) filter (where x.kind = 'activity') as activities,
           min(x.created_at) filter (where x.kind = 'activity') as first_activity_at,
           count(x.id) filter (where x.kind = 'day_off') as day_offs,
           min(x.created_at) filter (where x.kind = 'day_off') as first_day_off_at,
           count(x.id) filter (where x.kind = 'activity' and x.is_workout and x.effort = 5) as beast,
           (array_agg(x.created_at order by x.created_at)
              filter (where x.kind = 'activity' and x.is_workout and x.effort = 5))[5] as beast_at,
           count(x.id) filter (where x.kind = 'activity' and not x.is_workout) as habits,
           (array_agg(x.created_at order by x.created_at)
              filter (where x.kind = 'activity' and not x.is_workout))[10] as habits_at,
           -- Madrugador: treino registrado entre 4h e 7h no fuso do desafio
           -- (a partir das 4h para não contar quem posta de madrugada o treino da noite).
           min(x.created_at) filter (
             where x.kind = 'activity' and x.is_workout
               and (x.created_at at time zone c.timezone)::time >= time '04:00'
               and (x.created_at at time zone c.timezone)::time <  time '07:00'
           ) as early_at
    from members m
    cross join c
    left join ci x on x.user_id = m.user_id
    group by m.user_id
  )

  -- Resultado ------------------------------------------------------------
  select 'first_together'::text, null::uuid, least(t.n, 1)::numeric, 1::numeric, t.at
    from together t, c
  union all
  select 'in_sync', null, least(s.n, 7)::numeric, 7, s.at
    from sync s, c
  union all
  select 'effective_nudge', null, (case when h.at is null then 0 else 1 end)::numeric, 1, h.at
    from nudge_hits h, c
  union all
  select 'goal_reached', null, least(g.total, c.coop_goal_pts)::numeric, c.coop_goal_pts::numeric, g.at
    from goal g, c
  union all
  select 'first_step', p.user_id, least(p.activities, 1)::numeric, 1, p.first_activity_at
    from per_user p
  union all
  select 'streak_7', p.user_id,
         (case when s.at7 is not null then 7 else least(coalesce(s.current_len, 0), 7) end)::numeric, 7, s.at7
    from per_user p left join streaks s on s.user_id = p.user_id
  union all
  select 'streak_30', p.user_id,
         (case when s.at30 is not null then 30 else least(coalesce(s.current_len, 0), 30) end)::numeric, 30, s.at30
    from per_user p left join streaks s on s.user_id = p.user_id
  union all
  select 'day_off', p.user_id, least(p.day_offs, 1)::numeric, 1, p.first_day_off_at
    from per_user p
  union all
  select 'beast_mode', p.user_id, least(p.beast, 5)::numeric, 5, p.beast_at
    from per_user p
  union all
  select 'versatile', p.user_id, least(coalesce(v.n, 0), 3)::numeric, 3, v.at
    from per_user p left join modalities v on v.user_id = p.user_id
  union all
  select 'early_bird', p.user_id, (case when p.early_at is null then 0 else 1 end)::numeric, 1, p.early_at
    from per_user p
  union all
  select 'focus', p.user_id, least(p.habits, 10)::numeric, 10, p.habits_at
    from per_user p;
$$;

-- 9. Aviso de check-in do parceiro: mostra a modalidade -----------------
-- Quando o check-in valeu só para a meta (categoria repetida no dia), o
-- aviso diz isso em vez de "+2 pts" (para não parecer ponto no X1).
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
  if new.kind <> 'activity' then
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
