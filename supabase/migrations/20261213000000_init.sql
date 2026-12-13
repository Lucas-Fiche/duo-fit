-- =====================================================================
-- DuoFit — Schema inicial (Supabase / PostgreSQL 15+)
-- ---------------------------------------------------------------------
-- Princípios:
--   * Toda escrita sensível passa por RPC (create_challenge, join_challenge)
--     ou por triggers que validam e recalculam campos. O cliente nunca
--     decide pontos, data do check-in ou estorno de carta.
--   * Pontuação, streak e cartas restantes são DERIVADOS dos check-ins
--     (não há colunas de "saldo" que possam dessincronizar).
--   * RLS em todas as tabelas: só os 2 membros do desafio enxergam os dados.
-- =====================================================================


-- =====================================================================
-- 1. ENUMS
-- =====================================================================
create type public.challenge_status as enum ('waiting', 'active', 'cancelled');
-- 'finished' não é armazenado: o desafio terminou quando hoje > end_date.

create type public.partner_color as enum ('coral', 'teal');
create type public.proof_type    as enum ('live_photo', 'photo_or_print', 'none');
create type public.reward_kind   as enum ('x1', 'coop');
create type public.checkin_kind  as enum ('activity', 'day_off');


-- =====================================================================
-- 2. TABELAS
-- =====================================================================

-- 2.1 Perfil público de cada usuário (1:1 com auth.users) -------------
create table public.profiles (
  id                      uuid primary key references auth.users (id) on delete cascade,
  display_name            text not null check (char_length(display_name) between 1 and 40),
  avatar_url              text,
  -- Preferências da tela Perfil & Ajustes
  notify_partner_checkin  boolean not null default true,
  allow_nudges            boolean not null default true,
  weekly_weight_reminder  boolean not null default true,
  created_at              timestamptz not null default now()
);

-- 2.2 Desafio ----------------------------------------------------------
create table public.challenges (
  id                         uuid primary key default gen_random_uuid(),
  name                       text not null check (char_length(name) between 1 and 60),
  start_date                 date not null,
  duration_days              int  not null check (duration_days between 7 and 365),
  end_date                   date generated always as (start_date + duration_days - 1) stored,
  coop_goal_pts              numeric(6,1) not null check (coop_goal_pts > 0),
  together_bonus_pts         numeric(4,1) not null default 2 check (together_bonus_pts >= 0),
  immunity_cards_per_person  smallint not null default 3 check (immunity_cards_per_person between 0 and 10),
  weekly_weight_enabled      boolean not null default true,
  -- Fuso usado para decidir "qual é o dia de hoje" (limite diário, streak).
  timezone                   text not null default 'America/Sao_Paulo',
  invite_code                text not null unique,
  status                     public.challenge_status not null default 'waiting',
  created_by                 uuid not null references public.profiles (id) on delete cascade,
  created_at                 timestamptz not null default now()
);

-- 2.3 Membros (exatamente 2 por desafio) --------------------------------
create table public.challenge_members (
  challenge_id  uuid not null references public.challenges (id) on delete cascade,
  user_id       uuid not null references public.profiles (id)   on delete cascade,
  color         public.partner_color not null,
  joined_at     timestamptz not null default now(),
  primary key (challenge_id, user_id),
  -- Truque: como só existem 2 cores, este UNIQUE limita o desafio a 2 membros.
  unique (challenge_id, color)
);
create index challenge_members_user_idx on public.challenge_members (user_id);

-- 2.4 Recompensas escolhidas (1 para o X1 e 1 para o Cooperativo) -------
-- Os cards pré-definidos (🍣 🎬 🍕 💆) vivem no front-end; aqui fica só
-- o card escolhido (pré-definido ou personalizado).
create table public.challenge_rewards (
  id            uuid primary key default gen_random_uuid(),
  challenge_id  uuid not null references public.challenges (id) on delete cascade,
  kind          public.reward_kind not null,
  emoji         text not null check (char_length(emoji) between 1 and 16),
  title         text not null check (char_length(title) between 1 and 40),
  is_custom     boolean not null default false,
  unique (challenge_id, kind)
);

-- 2.5 Catálogo de pontos do desafio ------------------------------------
create table public.activities (
  id                 uuid primary key default gen_random_uuid(),
  challenge_id       uuid not null references public.challenges (id) on delete cascade,
  name               text not null check (char_length(name) between 1 and 40),
  icon               text not null default 'dumbbell',   -- nome do ícone lucide-react
  points             numeric(4,1) not null check (points > 0),
  proof              public.proof_type not null default 'live_photo',
  -- "Conta como treino": define se a atividade mantém o streak e estorna
  -- a carta de imunidade (Musculação/Cardio = sim; Dieta/Água = não).
  counts_as_workout  boolean not null default true,
  position           smallint not null default 0,
  unique (challenge_id, name)
);

-- 2.6 Check-ins (atividade OU carta de imunidade) ----------------------
-- Uma única tabela alimenta o Feed do Diário em ordem cronológica.
create table public.check_ins (
  id                uuid primary key default gen_random_uuid(),
  challenge_id      uuid not null references public.challenges (id) on delete cascade,
  user_id           uuid not null references public.profiles (id)   on delete cascade,
  kind              public.checkin_kind not null,
  local_date        date not null,                 -- preenchido pelo trigger
  activity_id       uuid references public.activities (id) on delete restrict,
  points            numeric(4,1) not null default 0, -- snapshot (trigger)
  is_workout        boolean not null default false,  -- snapshot (trigger)
  trained_together  boolean not null default false,
  effort            smallint check (effort between 1 and 5),
  caption           text check (char_length(caption) <= 280),
  photo_path        text,                            -- caminho no bucket checkin-photos
  day_off_reason    text check (char_length(day_off_reason) <= 200),
  refunded_at       timestamptz,                     -- carta devolvida (estorno)
  created_at        timestamptz not null default now(),

  constraint check_ins_shape check (
    (kind = 'activity'
       and activity_id is not null and effort is not null
       and day_off_reason is null and refunded_at is null)
    or
    (kind = 'day_off'
       and activity_id is null and points = 0 and effort is null
       and photo_path is null and caption is null and trained_together = false)
  )
);

-- Limite diário: cada atividade 1x por dia por pessoa.
create unique index check_ins_one_activity_per_day
  on public.check_ins (user_id, activity_id, local_date) where kind = 'activity';
-- No máximo 1 carta de imunidade por dia por pessoa.
create unique index check_ins_one_day_off_per_day
  on public.check_ins (challenge_id, user_id, local_date) where kind = 'day_off';
create index check_ins_feed_idx on public.check_ins (challenge_id, created_at desc);

-- 2.7 Reações com emoji -------------------------------------------------
create table public.reactions (
  check_in_id  uuid not null references public.check_ins (id) on delete cascade,
  user_id      uuid not null references public.profiles (id)  on delete cascade,
  -- ❤️ = U+2764 U+FE0F: o front deve usar exatamente estas strings.
  emoji        text not null check (emoji in ('🔥', '👏', '💪', '❤️')),
  created_at   timestamptz not null default now(),
  primary key (check_in_id, user_id, emoji)
);

-- 2.8 Pesagem semanal ---------------------------------------------------
create table public.weight_logs (
  id            uuid primary key default gen_random_uuid(),
  challenge_id  uuid not null references public.challenges (id) on delete cascade,
  user_id       uuid not null references public.profiles (id)   on delete cascade,
  week_number   smallint not null,  -- S1, S2... relativo ao início (trigger)
  weight_kg     numeric(5,2) not null check (weight_kg between 20 and 400),
  created_at    timestamptz not null default now(),
  unique (challenge_id, user_id, week_number)
);

-- 2.9 Cutucadas ---------------------------------------------------------
create table public.nudges (
  id            uuid primary key default gen_random_uuid(),
  challenge_id  uuid not null references public.challenges (id) on delete cascade,
  from_user     uuid not null references public.profiles (id)   on delete cascade,
  to_user       uuid not null references public.profiles (id)   on delete cascade,
  local_date    date not null,     -- trigger
  seen_at       timestamptz,
  created_at    timestamptz not null default now(),
  unique (challenge_id, from_user, local_date)   -- 1 cutucada por dia
);


-- =====================================================================
-- 3. FUNÇÕES AUXILIARES
-- =====================================================================
-- SECURITY DEFINER + search_path vazio: rodam com privilégio do dono,
-- evitando recursão de RLS (a policy de challenge_members consultaria
-- a própria challenge_members).

create or replace function public.is_challenge_member(p_challenge_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.challenge_members
    where challenge_id = p_challenge_id and user_id = auth.uid()
  );
$$;

-- Versão para Storage: a pasta vem como texto e pode não ser um uuid válido.
create or replace function public.is_challenge_member_text(p_folder text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.challenge_members
    where challenge_id::text = p_folder and user_id = auth.uid()
  );
$$;

create or replace function public.shares_challenge_with(p_other uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.challenge_members me
    join public.challenge_members other on other.challenge_id = me.challenge_id
    where me.user_id = auth.uid() and other.user_id = p_other
  );
$$;

-- "Hoje" no fuso do desafio.
create or replace function public.challenge_today(p_challenge_id uuid)
returns date
language sql stable security definer set search_path = ''
as $$
  select (now() at time zone timezone)::date
  from public.challenges where id = p_challenge_id;
$$;

-- Usuário já está num desafio aguardando parceiro ou em andamento?
create or replace function public.has_ongoing_challenge(p_user uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.challenge_members m
    join public.challenges c on c.id = m.challenge_id
    where m.user_id = p_user
      and c.status in ('waiting', 'active')
      and c.end_date >= (now() at time zone c.timezone)::date
  );
$$;

-- Código de convite curto, sem caracteres ambíguos (0/O, 1/I/L).
create or replace function public.generate_invite_code()
returns text
language plpgsql volatile set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.challenges where invite_code = code);
  end loop;
  return code;
end;
$$;


-- =====================================================================
-- 4. TRIGGERS
-- =====================================================================

-- 4.1 Cria o profile quando um usuário se cadastra (e-mail ou Google) ---
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(new.email, '@', 1)
    ), 40),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4.2 Validação e campos calculados do check-in -------------------------
create or replace function public.check_ins_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_ch     public.challenges;
  v_act    public.activities;
  v_today  date;
  v_used   int;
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

create trigger check_ins_validate
  before insert on public.check_ins
  for each row execute function public.check_ins_before_insert();

-- 4.3 Estorno automático da carta de imunidade --------------------------
-- Se a pessoa usou uma carta e depois fez um check-in de TREINO no mesmo
-- dia, a carta volta ao saldo (saldo = cartas - day_offs não estornados).
create or replace function public.refund_day_off_on_workout()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.kind = 'activity' and new.is_workout then
    update public.check_ins
       set refunded_at = now()
     where challenge_id = new.challenge_id
       and user_id      = new.user_id
       and kind         = 'day_off'
       and local_date   = new.local_date
       and refunded_at is null;
  end if;
  return null;
end;
$$;

create trigger check_ins_refund_day_off
  after insert on public.check_ins
  for each row execute function public.refund_day_off_on_workout();

-- 4.4 Pesagem: calcula a semana (S1, S2...) e valida ---------------------
create or replace function public.weight_logs_before_write()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_ch    public.challenges;
  v_today date;
begin
  select * into v_ch from public.challenges where id = new.challenge_id;
  if not v_ch.weekly_weight_enabled then
    raise exception 'A pesagem semanal está desativada neste desafio' using errcode = 'P0001';
  end if;

  v_today := (now() at time zone v_ch.timezone)::date;
  if v_today > v_ch.end_date then
    raise exception 'Este desafio já terminou' using errcode = 'P0001';
  end if;

  -- Pesagem antes do início conta como S1 (peso inicial).
  new.week_number := greatest(1, (v_today - v_ch.start_date) / 7 + 1);
  new.created_at  := now();
  return new;
end;
$$;

create trigger weight_logs_validate
  before insert or update on public.weight_logs
  for each row execute function public.weight_logs_before_write();

-- 4.5 Cutucada: só para o parceiro, se ele permitir ---------------------
create or replace function public.nudges_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.to_user = new.from_user or not exists (
    select 1 from public.challenge_members
    where challenge_id = new.challenge_id and user_id = new.to_user
  ) then
    raise exception 'Só dá para cutucar o seu parceiro de desafio' using errcode = 'P0001';
  end if;

  if not (select allow_nudges from public.profiles where id = new.to_user) then
    raise exception 'Seu parceiro desativou as cutucadas' using errcode = 'P0001';
  end if;

  new.local_date := public.challenge_today(new.challenge_id);
  new.created_at := now();
  new.seen_at    := null;
  return new;
end;
$$;

create trigger nudges_validate
  before insert on public.nudges
  for each row execute function public.nudges_before_insert();


-- =====================================================================
-- 5. RPCs (chamadas pelo front com supabase.rpc)
-- =====================================================================

-- 5.1 Criar desafio (tudo numa transação) -------------------------------
-- p_x1_reward / p_coop_reward: {"emoji":"🍣","title":"Jantar Sushi","is_custom":false}
-- p_activities: [{"name":"Musculação","icon":"dumbbell","points":2,
--                 "proof":"live_photo","counts_as_workout":true}, ...]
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

  insert into public.activities (challenge_id, name, icon, points, proof, counts_as_workout, position)
  select
    v_challenge.id,
    a.value ->> 'name',
    coalesce(a.value ->> 'icon', 'dumbbell'),
    (a.value ->> 'points')::numeric,
    coalesce(a.value ->> 'proof', 'live_photo')::public.proof_type,
    coalesce((a.value ->> 'counts_as_workout')::boolean, true),
    a.ordinality - 1
  from jsonb_array_elements(p_activities) with ordinality as a(value, ordinality);

  return v_challenge;
end;
$$;

-- 5.2 Prévia do convite (antes de entrar: "Lucas te convidou...") -------
create or replace function public.get_invite_preview(p_code text)
returns table (challenge_name text, creator_name text, start_date date, duration_days int, is_open boolean)
language sql stable security definer set search_path = ''
as $$
  select c.name, p.display_name, c.start_date, c.duration_days, c.status = 'waiting'
  from public.challenges c
  join public.profiles p on p.id = c.created_by
  where c.invite_code = upper(replace(trim(p_code), '#', ''));
$$;

-- 5.3 Entrar com código de convite ---------------------------------------
create or replace function public.join_challenge(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_ch  public.challenges;
begin
  if v_uid is null then
    raise exception 'Não autenticado' using errcode = '28000';
  end if;

  -- FOR UPDATE: se duas pessoas usarem o código ao mesmo tempo, uma espera.
  select * into v_ch from public.challenges
  where invite_code = upper(replace(trim(p_code), '#', ''))
  for update;

  if not found then
    raise exception 'Código de convite inválido' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.challenge_members
             where challenge_id = v_ch.id and user_id = v_uid) then
    return v_ch.id;  -- já é membro (ex.: abriu o link de novo)
  end if;
  if v_ch.status <> 'waiting' then
    raise exception 'Este desafio já está completo ou foi cancelado' using errcode = 'P0001';
  end if;
  if public.has_ongoing_challenge(v_uid) then
    raise exception 'Você já participa de um desafio em andamento' using errcode = 'P0001';
  end if;

  insert into public.challenge_members (challenge_id, user_id, color)
  values (v_ch.id, v_uid, 'teal');

  update public.challenges set status = 'active' where id = v_ch.id;
  return v_ch.id;
end;
$$;

-- 5.4 Cancelar desafio na sala de espera ---------------------------------
create or replace function public.cancel_challenge(p_challenge_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.challenges
     set status = 'cancelled'
   where id = p_challenge_id and created_by = auth.uid() and status = 'waiting';
  if not found then
    raise exception 'Só é possível cancelar um desafio seu que ainda aguarda o parceiro' using errcode = 'P0001';
  end if;
end;
$$;

-- 5.5 Placar competitivo (X1): pontos, streak e cartas por membro ---------
-- SECURITY INVOKER (padrão): a RLS garante que só membros vejam algo.
create or replace function public.get_scoreboard(p_challenge_id uuid)
returns table (
  user_id           uuid,
  display_name      text,
  avatar_url        text,
  color             public.partner_color,
  points            numeric,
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
           sum(ci.points) as points,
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

-- 5.6 Meta cooperativa ----------------------------------------------------
-- Bônus de Treino Junto: conta 1x por DIA para o casal, mesmo que os dois
-- marquem o toggle (ou que um faça Musculação + Cardio juntos).
create or replace function public.get_coop_progress(p_challenge_id uuid)
returns table (
  members_points  numeric,
  together_days   int,
  bonus_points    numeric,
  total_points    numeric,
  goal_points     numeric
)
language sql stable set search_path = ''
as $$
  with c as (
    select id, coop_goal_pts, together_bonus_pts
    from public.challenges where id = p_challenge_id
  ),
  pts as (
    select coalesce(sum(points), 0) as s
    from public.check_ins where challenge_id = p_challenge_id
  ),
  tg as (
    select count(distinct local_date)::int as d
    from public.check_ins
    where challenge_id = p_challenge_id and trained_together
  )
  select pts.s, tg.d, tg.d * c.together_bonus_pts, pts.s + tg.d * c.together_bonus_pts, c.coop_goal_pts
  from c, pts, tg;
$$;

-- 5.7 Grid 2x2 de estatísticas (Diário → Evolução) -----------------------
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
    (select a.name from public.check_ins ci
       join public.activities a on a.id = ci.activity_id
      where ci.challenge_id = p_challenge_id
      group by a.name
      order by count(*) desc, a.name
      limit 1),
    (select count(*)::int from public.check_ins
      where challenge_id = p_challenge_id and kind = 'activity');
$$;

-- 5.8 Consistência semanal (dias com treino por semana e por pessoa) -----
create or replace function public.get_weekly_consistency(p_challenge_id uuid)
returns table (week_number int, user_id uuid, active_days int)
language sql stable set search_path = ''
as $$
  select ((ci.local_date - c.start_date) / 7 + 1)::int as week_number,
         ci.user_id,
         count(distinct ci.local_date)::int as active_days
  from public.check_ins ci
  join public.challenges c on c.id = ci.challenge_id
  where ci.challenge_id = p_challenge_id
    and ci.kind = 'activity' and ci.is_workout
  group by 1, 2
  order by 1, 2;
$$;


-- =====================================================================
-- 6. ROW LEVEL SECURITY
-- =====================================================================
alter table public.profiles           enable row level security;
alter table public.challenges         enable row level security;
alter table public.challenge_members  enable row level security;
alter table public.challenge_rewards  enable row level security;
alter table public.activities         enable row level security;
alter table public.check_ins          enable row level security;
alter table public.reactions          enable row level security;
alter table public.weight_logs        enable row level security;
alter table public.nudges             enable row level security;

-- profiles: eu e meu parceiro; só eu edito o meu.
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.shares_challenge_with(id));
create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Desafio, membros, recompensas e catálogo: leitura para membros.
-- Escrita somente pelas RPCs (SECURITY DEFINER), por isso não há policies de insert/update.
create policy challenges_select on public.challenges
  for select to authenticated using (public.is_challenge_member(id));
create policy challenge_members_select on public.challenge_members
  for select to authenticated using (public.is_challenge_member(challenge_id));
create policy challenge_rewards_select on public.challenge_rewards
  for select to authenticated using (public.is_challenge_member(challenge_id));
create policy activities_select on public.activities
  for select to authenticated using (public.is_challenge_member(challenge_id));

-- check_ins: membros leem; cada um publica os seus. Sem update/delete:
-- check-in publicado é definitivo (o estorno é feito pelo trigger).
create policy check_ins_select on public.check_ins
  for select to authenticated using (public.is_challenge_member(challenge_id));
create policy check_ins_insert on public.check_ins
  for insert to authenticated
  with check (user_id = auth.uid() and public.is_challenge_member(challenge_id));

-- reactions: membros leem; reajo apenas a check-ins do parceiro; removo as minhas.
create policy reactions_select on public.reactions
  for select to authenticated
  using (exists (select 1 from public.check_ins ci where ci.id = check_in_id));
create policy reactions_insert on public.reactions
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.check_ins ci
                where ci.id = check_in_id and ci.user_id <> auth.uid())
  );
create policy reactions_delete on public.reactions
  for delete to authenticated using (user_id = auth.uid());

-- weight_logs: privado — só o dono vê e edita o próprio peso.
create policy weight_logs_select on public.weight_logs
  for select to authenticated using (user_id = auth.uid());
create policy weight_logs_insert on public.weight_logs
  for insert to authenticated
  with check (user_id = auth.uid() and public.is_challenge_member(challenge_id));
create policy weight_logs_update on public.weight_logs
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- nudges: quem enviou e quem recebeu enxergam; o destinatário marca como vista.
create policy nudges_select on public.nudges
  for select to authenticated using (auth.uid() in (from_user, to_user));
create policy nudges_insert on public.nudges
  for insert to authenticated
  with check (from_user = auth.uid() and public.is_challenge_member(challenge_id));
create policy nudges_update on public.nudges
  for update to authenticated
  using (to_user = auth.uid()) with check (to_user = auth.uid());

-- =====================================================================
-- 7. PERMISSÕES (GRANTS)
-- ---------------------------------------------------------------------
-- O projeto foi criado com "Grant API access to new tables automatically"
-- DESLIGADO: nenhuma tabela/função fica acessível pela Data API até
-- receber um GRANT explícito. As duas camadas se completam:
--   * GRANT → O QUE cada papel pode fazer (ler, inserir, quais colunas alterar)
--   * RLS   → EM QUAIS LINHAS ele pode fazer isso
-- Papéis do Supabase: anon (sem login), authenticated (logado) e
-- service_role (só no servidor; ignora RLS).
-- =====================================================================

-- Ponto de partida limpo, independente da configuração do projeto.
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;

-- service_role: acesso total (para futuras Edge Functions, ex.: notificações push).
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- anon: nada. Todas as telas com dados exigem login.

-- authenticated: leitura (a RLS filtra para os dados do próprio desafio).
grant select on
  public.profiles, public.challenges, public.challenge_members, public.challenge_rewards,
  public.activities, public.check_ins, public.reactions, public.weight_logs, public.nudges
to authenticated;

-- authenticated: escrita só onde o app escreve direto (o resto passa pelas RPCs).
grant insert on public.check_ins, public.reactions, public.weight_logs, public.nudges to authenticated;
grant delete on public.reactions to authenticated;   -- desfazer reação

-- Updates por coluna: mesmo dono da linha, só altera estes campos.
grant update (display_name, avatar_url, notify_partner_checkin, allow_nudges, weekly_weight_reminder)
  on public.profiles to authenticated;
grant update (weight_kg) on public.weight_logs to authenticated;
grant update (seen_at) on public.nudges to authenticated;

-- Funções que o usuário logado executa:
grant execute on function
  -- RPCs chamadas pelo front
  public.create_challenge(text, date, int, numeric, numeric, smallint, boolean, jsonb, jsonb, jsonb),
  public.join_challenge(text),
  public.cancel_challenge(uuid),
  public.get_invite_preview(text),
  public.get_scoreboard(uuid),
  public.get_coop_progress(uuid),
  public.get_challenge_stats(uuid),
  public.get_weekly_consistency(uuid),
  -- Usadas dentro das policies de RLS (rodam com o papel de quem consulta)
  public.is_challenge_member(uuid),
  public.is_challenge_member_text(text),
  public.shares_challenge_with(uuid)
to authenticated;
-- Funções de trigger e auxiliares internas (generate_invite_code,
-- has_ongoing_challenge, challenge_today...) não precisam de GRANT: só são
-- chamadas de dentro de funções SECURITY DEFINER, que rodam como o dono.


-- =====================================================================
-- 8. STORAGE
-- =====================================================================
-- checkin-photos (privado): {challenge_id}/{user_id}/{uuid}.webp
--   lido via signed URL, apenas por membros do desafio.
-- avatars (público):        {user_id}/avatar.webp
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('checkin-photos', 'checkin-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars',        'avatars',        true,  2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy checkin_photos_select on storage.objects
  for select to authenticated
  using (bucket_id = 'checkin-photos'
         and public.is_challenge_member_text((storage.foldername(name))[1]));

create policy checkin_photos_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'checkin-photos'
              and public.is_challenge_member_text((storage.foldername(name))[1])
              and (storage.foldername(name))[2] = auth.uid()::text);

-- Permite apagar a própria foto (limpeza se o check-in falhar após o upload).
create policy checkin_photos_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'checkin-photos'
         and (storage.foldername(name))[2] = auth.uid()::text);

create policy avatars_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_update on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);


-- =====================================================================
-- 9. REALTIME (feed, reações, cutucadas e sala de espera ao vivo)
-- =====================================================================
alter table public.reactions replica identity full;  -- eventos de DELETE com dados completos
alter publication supabase_realtime
  add table public.check_ins, public.reactions, public.nudges,
            public.challenge_members, public.challenges;
