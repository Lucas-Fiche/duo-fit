-- =====================================================================
-- DuoFit — Duelo entre Casais (1/2): modalidade, equipes e convites
-- =====================================================================
-- Um desafio passa a ter uma modalidade (challenges.mode):
--   'couple' → Duelo no Casal, o que já existia: 2 pessoas, placar
--              individual + Meta Cooperativa. Nada muda para ele.
--   'teams'  → Duelo entre Casais: 2 casais (4 pessoas), a maior soma
--              vence. Sem Meta Cooperativa.
--
-- A ideia central: "o casal" de uma pessoa são os membros do mesmo desafio
-- com o MESMO team_id. No Duelo no Casal o team_id é nulo para os dois,
-- então a mesma regra vale nas duas modalidades. Toda função que precisa
-- saber "quem é o parceiro" usa private.partner_of (nunca "o outro membro").
--
-- Convites de um Duelo entre Casais:
--   challenges.invite_code → para o casal adversário (escolhe nome/cor/mascote)
--   team_invites.code      → para completar cada casal; só o próprio casal vê
--
-- Só acrescenta: a versão atual do app continua funcionando.
-- A pontuação e as outras regras ficam na parte 2 (20261231010000).
-- =====================================================================


-- =====================================================================
-- 1. TABELAS
-- =====================================================================
alter table public.challenges
  add column mode      text     not null default 'couple' check (mode in ('couple', 'teams')),
  add column max_teams smallint not null default 2 check (max_teams between 2 and 4);

-- Meta Cooperativa: obrigatória no Duelo no Casal, inexistente entre casais.
alter table public.challenges alter column coop_goal_pts drop not null;
alter table public.challenges add constraint challenges_coop_goal_by_mode
  check ((mode = 'couple') = (coop_goal_pts is not null));

create table public.challenge_teams (
  id                   uuid primary key default gen_random_uuid(),
  challenge_id         uuid not null references public.challenges (id) on delete cascade,
  name                 text not null check (char_length(name) between 1 and 30),
  -- Texto + check (e não enum): dá para acrescentar opções numa migration simples.
  color                text not null check (color in ('coral', 'teal', 'blue')),
  mascot               text not null check (mascot in ('capivara', 'lobo-guara')),
  -- "Sim" deste casal para cancelar o desafio em andamento (precisa dos dois).
  cancel_requested_at  timestamptz,
  cancel_requested_by  uuid references public.profiles (id) on delete set null,
  created_at           timestamptz not null default now(),
  unique (challenge_id, color),
  unique (challenge_id, mascot),
  unique (id, challenge_id)   -- alvo da chave composta em challenge_members
);

-- Código para completar um casal. Fica fora de challenge_teams porque o
-- casal adversário enxerga a equipe, mas não pode ver este código.
create table public.team_invites (
  team_id  uuid primary key references public.challenge_teams (id) on delete cascade,
  code     text not null unique
);

alter table public.challenge_members
  add column team_id uuid,
  -- Chave composta: a equipe é sempre do mesmo desafio do membro.
  add constraint challenge_members_team_fkey
    foreign key (team_id, challenge_id) references public.challenge_teams (id, challenge_id) on delete cascade;

-- A cor da pessoa (coral/turquesa) passa a ser única DENTRO do casal.
-- "nulls not distinct": no Duelo no Casal (team_id nulo) a regra segue igual.
alter table public.challenge_members drop constraint challenge_members_challenge_id_color_key;
alter table public.challenge_members add constraint challenge_members_one_color_per_couple
  unique nulls not distinct (challenge_id, team_id, color);


-- =====================================================================
-- 2. QUEM É O CASAL
-- =====================================================================
-- Parceiro(a) de uma pessoa no desafio (nulo se ainda não entrou).
create or replace function private.partner_of(p_challenge_id uuid, p_user_id uuid)
returns uuid
language sql stable security definer set search_path = ''
as $$
  select other.user_id
  from public.challenge_members me
  join public.challenge_members other
    on other.challenge_id = me.challenge_id
   and other.team_id is not distinct from me.team_id
   and other.user_id <> me.user_id
  where me.challenge_id = p_challenge_id and me.user_id = p_user_id;
$$;

-- p_user_id sou eu ou meu parceiro(a)? (usada na RLS e nas consultas do app)
create or replace function public.is_my_couple(p_challenge_id uuid, p_user_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.challenge_members me
    join public.challenge_members other
      on other.challenge_id = me.challenge_id
     and other.team_id is not distinct from me.team_id
    where me.challenge_id = p_challenge_id
      and me.user_id = auth.uid()
      and other.user_id = p_user_id
  );
$$;

-- No máximo 2 pessoas por casal (segunda barreira, além das RPCs).
create or replace function private.challenge_members_limit()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.challenges where id = new.challenge_id for update;
  if (select count(*) from public.challenge_members
      where challenge_id = new.challenge_id and team_id is not distinct from new.team_id) >= 2 then
    raise exception 'Este convite já foi utilizado: o desafio já está completo' using errcode = 'P0001';
  end if;
  return new;
end;
$$;


-- =====================================================================
-- 3. RLS E PERMISSÕES DAS TABELAS NOVAS
-- =====================================================================
alter table public.challenge_teams enable row level security;
alter table public.team_invites    enable row level security;

create policy challenge_teams_select on public.challenge_teams
  for select to authenticated using (public.is_challenge_member(challenge_id));

-- Só o próprio casal vê o código do casal.
create policy team_invites_select on public.team_invites
  for select to authenticated
  using (exists (
    select 1 from public.challenge_members m
    where m.team_id = team_invites.team_id and m.user_id = auth.uid()
  ));

revoke all on public.challenge_teams, public.team_invites from anon, authenticated;
grant select on public.challenge_teams, public.team_invites to authenticated;
grant all on public.challenge_teams, public.team_invites to service_role;


-- =====================================================================
-- 4. CRIAR DESAFIO
-- =====================================================================
-- Código novo não pode repetir nenhum dos dois tipos de convite.
create or replace function public.generate_invite_code()
returns text
language plpgsql volatile set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_code text;
begin
  loop
    v_code := '';
    for i in 1..6 loop
      v_code := v_code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.challenges where invite_code = v_code)
          and not exists (select 1 from public.team_invites where code = v_code);
  end loop;
  return v_code;
end;
$$;

-- O que as duas modalidades têm em comum: validações, o desafio e o
-- catálogo de pontos. p_coop_goal_pts nulo = Duelo entre Casais.
create or replace function private.insert_challenge(
  p_name                text,
  p_start_date          date,
  p_duration_days       int,
  p_coop_goal_pts       numeric,
  p_together_bonus_pts  numeric,
  p_immunity_cards      smallint,
  p_weekly_weight       boolean,
  p_activities          jsonb,
  p_mode                text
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
  -- Fila por pessoa: dois envios ao mesmo tempo não criam dois desafios.
  perform pg_advisory_xact_lock(hashtext('challenge:' || v_uid::text));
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
    immunity_cards_per_person, weekly_weight_enabled, invite_code, created_by, mode
  ) values (
    p_name, p_start_date, p_duration_days, p_coop_goal_pts, p_together_bonus_pts,
    p_immunity_cards, p_weekly_weight, public.generate_invite_code(), v_uid, p_mode
  )
  returning * into v_challenge;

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

-- Prêmio escolhido na criação ('x1' = quem vence, 'coop' = Meta Cooperativa).
create or replace function private.insert_reward(p_challenge_id uuid, p_kind public.reward_kind, p_reward jsonb)
returns void
language sql security definer set search_path = ''
as $$
  insert into public.challenge_rewards (challenge_id, kind, emoji, title, is_custom)
  values (p_challenge_id, p_kind, p_reward ->> 'emoji', p_reward ->> 'title',
          coalesce((p_reward ->> 'is_custom')::boolean, false));
$$;

-- Duelo no Casal: mesma assinatura e mesmo resultado de antes.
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
  v_challenge public.challenges;
begin
  v_challenge := private.insert_challenge(
    p_name, p_start_date, p_duration_days, p_coop_goal_pts, p_together_bonus_pts,
    p_immunity_cards, p_weekly_weight, p_activities, 'couple'
  );
  -- Quem cria é Coral; quem entra pelo convite é Turquesa.
  insert into public.challenge_members (challenge_id, user_id, color)
  values (v_challenge.id, auth.uid(), 'coral');
  perform private.insert_reward(v_challenge.id, 'x1', p_x1_reward);
  perform private.insert_reward(v_challenge.id, 'coop', p_coop_reward);
  return v_challenge;
end;
$$;

-- Cria um casal no desafio, com a pessoa logada como primeiro membro.
-- p_team: { "name", "color", "mascot" }. Quem chama já travou o desafio.
create or replace function private.insert_team(p_challenge_id uuid, p_team jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_name    text := btrim(coalesce(p_team ->> 'name', ''));
  v_color   text := p_team ->> 'color';
  v_mascot  text := p_team ->> 'mascot';
  v_team_id uuid;
begin
  if char_length(v_name) not between 1 and 30 then
    raise exception 'Dê um nome ao casal (até 30 letras)' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.challenge_teams where challenge_id = p_challenge_id and color = v_color) then
    raise exception 'Essa cor já é do outro casal. Escolha outra.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.challenge_teams where challenge_id = p_challenge_id and mascot = v_mascot) then
    raise exception 'Esse mascote já é do outro casal. Escolha outro.' using errcode = 'P0001';
  end if;

  insert into public.challenge_teams (challenge_id, name, color, mascot)
  values (p_challenge_id, v_name, v_color, v_mascot)
  returning id into v_team_id;

  insert into public.team_invites (team_id, code) values (v_team_id, public.generate_invite_code());
  insert into public.challenge_members (challenge_id, user_id, color, team_id)
  values (p_challenge_id, auth.uid(), 'coral', v_team_id);
end;
$$;

-- Duelo entre Casais: desafio + casal de quem cria + os dois convites,
-- tudo ou nada.
create or replace function public.create_teams_challenge(
  p_name                text,
  p_start_date          date,
  p_duration_days       int,
  p_together_bonus_pts  numeric,
  p_immunity_cards      smallint,
  p_weekly_weight       boolean,
  p_reward              jsonb,
  p_activities          jsonb,
  p_team                jsonb
)
returns public.challenges
language plpgsql security definer set search_path = ''
as $$
declare
  v_challenge public.challenges;
begin
  v_challenge := private.insert_challenge(
    p_name, p_start_date, p_duration_days, null, p_together_bonus_pts,
    p_immunity_cards, p_weekly_weight, p_activities, 'teams'
  );
  perform private.insert_team(v_challenge.id, p_team);
  perform private.insert_reward(v_challenge.id, 'x1', p_reward);
  return v_challenge;
end;
$$;


-- =====================================================================
-- 5. CONVITES: SITUAÇÃO E PRÉVIA
-- =====================================================================
-- Desafio (e casal) de um código. team_id nulo = convite do desafio: do
-- parceiro no Duelo no Casal, do casal adversário no Duelo entre Casais.
create or replace function private.find_invite(p_code text)
returns table (challenge_id uuid, team_id uuid)
language sql stable security definer set search_path = ''
as $$
  select c.id, null::uuid
  from public.challenges c
  where c.invite_code = public.normalize_invite_code(p_code)
  union all
  select t.challenge_id, t.id
  from public.team_invites i
  join public.challenge_teams t on t.id = i.team_id
  where i.code = public.normalize_invite_code(p_code);
$$;

-- Ainda há vaga? No convite do casal adversário, vaga é de CASAL.
create or replace function private.invite_has_room(p_challenge public.challenges, p_team_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_challenge.status = 'waiting' and case
    when p_challenge.mode = 'teams' and p_team_id is null then
      (select count(*) from public.challenge_teams t where t.challenge_id = p_challenge.id) < p_challenge.max_teams
    else
      (select count(*) from public.challenge_members m
       where m.challenge_id = p_challenge.id and m.team_id is not distinct from p_team_id) < 2
  end;
$$;

-- 'open' | 'full' | 'cancelled' | 'ended' | 'invalid'
create or replace function public.get_invite_status(p_code text)
returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select case
             when c.status = 'cancelled' then 'cancelled'
             when (now() at time zone c.timezone)::date > c.end_date then 'ended'
             when not private.invite_has_room(c, i.team_id) then 'full'
             else 'open'
           end
    from private.find_invite(p_code) i
    join public.challenges c on c.id = i.challenge_id
  ), 'invalid');
$$;

-- Prévia de um convite aberto. Só primeiros nomes: nada de e-mail, foto,
-- código ou dado de saúde. Colunas novas no fim (por isso o drop):
--   invite_kind → 'partner' (completa um casal) ou 'rival' (casal adversário)
--   teams       → casais já formados: nome, cor, mascote, primeiros nomes e
--                 "is_yours" no casal em que a pessoa vai entrar
drop function public.get_invite_preview(text);
create function public.get_invite_preview(p_code text)
returns table (
  challenge_name    text,
  creator_name      text,
  start_date        date,
  duration_days     int,
  coop_goal_pts     numeric,
  x1_reward_emoji   text,
  x1_reward_title   text,
  coop_reward_emoji text,
  coop_reward_title text,
  is_open           boolean,
  mode              text,
  invite_kind       text,
  teams             jsonb
)
language sql stable security definer set search_path = ''
as $$
  select c.name,
         split_part(btrim(p.display_name), ' ', 1),
         c.start_date,
         c.duration_days,
         c.coop_goal_pts,
         x1.emoji, x1.title,
         coop.emoji, coop.title,
         true,
         c.mode,
         case when c.mode = 'teams' and i.team_id is null then 'rival' else 'partner' end,
         coalesce((
           select jsonb_agg(jsonb_build_object(
                    'name', t.name, 'color', t.color, 'mascot', t.mascot,
                    'is_yours', t.id is not distinct from i.team_id,
                    'members', (
                      select coalesce(jsonb_agg(split_part(btrim(mp.display_name), ' ', 1) order by m.joined_at), '[]'::jsonb)
                      from public.challenge_members m
                      join public.profiles mp on mp.id = m.user_id
                      where m.team_id = t.id
                    )
                  ) order by t.created_at)
           from public.challenge_teams t
           where t.challenge_id = c.id
         ), '[]'::jsonb)
  from private.find_invite(p_code) i
  join public.challenges c on c.id = i.challenge_id
  join public.profiles p on p.id = c.created_by
  left join public.challenge_rewards x1 on x1.challenge_id = c.id and x1.kind = 'x1'
  left join public.challenge_rewards coop on coop.challenge_id = c.id and coop.kind = 'coop'
  where public.get_invite_status(p_code) = 'open';
$$;


-- =====================================================================
-- 6. ENTRAR E SAIR
-- =====================================================================
-- Trava o desafio do convite e confere se a pessoa pode entrar. Devolve o
-- desafio e o casal; team_id e o resto só valem se already_in = false.
create or replace function private.claim_invite(
  p_code text, out challenge public.challenges, out team_id uuid, out already_in boolean
)
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id  uuid;
begin
  if v_uid is null then
    raise exception 'Não autenticado' using errcode = '28000';
  end if;

  select i.challenge_id, i.team_id into v_id, team_id from private.find_invite(p_code) i;
  if v_id is null then
    raise exception 'Código de convite inválido' using errcode = 'P0001';
  end if;
  -- FOR UPDATE: duas entradas ao mesmo tempo entram em fila; a segunda já
  -- encontra a vaga ocupada.
  select * into challenge from public.challenges c where c.id = v_id for update;

  already_in := exists (
    select 1 from public.challenge_members m where m.challenge_id = v_id and m.user_id = v_uid
  );
  if already_in then
    return;
  end if;
  if challenge.status = 'cancelled' then
    raise exception 'Este desafio foi cancelado' using errcode = 'P0001';
  end if;
  if not private.invite_has_room(challenge, team_id) then
    raise exception 'Este convite já foi utilizado: o desafio já está completo' using errcode = 'P0001';
  end if;
  if (now() at time zone challenge.timezone)::date > challenge.end_date then
    raise exception 'Este desafio já terminou' using errcode = 'P0001';
  end if;
  -- Mesma fila de insert_challenge: criar e entrar ao mesmo tempo não
  -- deixa a pessoa em dois desafios.
  perform pg_advisory_xact_lock(hashtext('challenge:' || v_uid::text));
  if public.has_ongoing_challenge(v_uid) then
    raise exception 'Você já participa de um desafio em andamento' using errcode = 'P0001';
  end if;
end;
$$;

-- Alguém entrou ou saiu: com todas as vagas ocupadas, o desafio começa.
-- Entre casais, se a data já passou, começa hoje e mantém a duração inteira.
-- O UPDATE acontece sempre: é ele que avisa a sala de espera (Realtime).
create or replace function private.refresh_waiting_challenge(p_challenge_id uuid)
returns void
language sql security definer set search_path = ''
as $$
  update public.challenges c
     set status     = case when s.complete then 'active' else c.status end,
         start_date = case when s.complete and c.mode = 'teams'
                           then greatest(c.start_date, (now() at time zone c.timezone)::date)
                           else c.start_date end
    from (
      select ch.id,
             (select count(*) from public.challenge_members m where m.challenge_id = ch.id)
               >= case ch.mode when 'teams' then ch.max_teams * 2 else 2 end as complete
      from public.challenges ch where ch.id = p_challenge_id
    ) s
   where c.id = s.id and c.status = 'waiting';
$$;

-- Completa um casal (nas duas modalidades). O convite do casal adversário
-- passa por join_as_rival_team, que pede nome, cor e mascote.
create or replace function public.join_challenge(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v record;
begin
  select * into v from private.claim_invite(p_code);
  if v.already_in then
    return (v.challenge).id;  -- ex.: abriu o link de novo
  end if;
  if (v.challenge).mode = 'teams' and v.team_id is null then
    raise exception 'Este convite é para um casal adversário: abra o link para escolher nome, cor e mascote'
      using errcode = 'P0001';
  end if;

  insert into public.challenge_members (challenge_id, user_id, team_id, color)
  values (
    (v.challenge).id, auth.uid(), v.team_id,
    -- Turquesa; Coral só se quem fundou o casal saiu da sala de espera.
    case when exists (
      select 1 from public.challenge_members m
      where m.challenge_id = (v.challenge).id and m.team_id is not distinct from v.team_id and m.color = 'teal'
    ) then 'coral' else 'teal' end::public.partner_color
  );
  perform private.refresh_waiting_challenge((v.challenge).id);
  return (v.challenge).id;
end;
$$;

-- Entra como casal adversário (a pessoa cria a equipe dela).
create or replace function public.join_as_rival_team(p_code text, p_team jsonb)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v record;
begin
  select * into v from private.claim_invite(p_code);
  if v.already_in then
    return (v.challenge).id;
  end if;
  if (v.challenge).mode <> 'teams' or v.team_id is not null then
    raise exception 'Este convite não é para um casal adversário' using errcode = 'P0001';
  end if;
  perform private.insert_team((v.challenge).id, p_team);
  perform private.refresh_waiting_challenge((v.challenge).id);
  return (v.challenge).id;
end;
$$;

-- Sair da sala de espera (entrou por engano). Quem criou usa cancel_challenge.
create or replace function public.leave_challenge(p_challenge_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_ch      public.challenges;
  v_team_id uuid;
begin
  select * into v_ch from public.challenges where id = p_challenge_id for update;
  if not found or v_ch.status <> 'waiting' then
    raise exception 'Só dá para sair enquanto o desafio espera todo mundo entrar' using errcode = 'P0001';
  end if;
  if v_ch.created_by = auth.uid() then
    raise exception 'Você criou este desafio: use "Cancelar desafio"' using errcode = 'P0001';
  end if;

  delete from public.challenge_members
   where challenge_id = p_challenge_id and user_id = auth.uid()
  returning team_id into v_team_id;
  if not found then
    raise exception 'Você não participa deste desafio' using errcode = 'P0001';
  end if;

  -- Casal vazio deixa de existir: a cor, o mascote e a vaga voltam.
  delete from public.challenge_teams t
   where t.id = v_team_id
     and not exists (select 1 from public.challenge_members m where m.team_id = t.id);
  perform private.refresh_waiting_challenge(p_challenge_id);
end;
$$;


-- =====================================================================
-- 7. CANCELAR DESAFIO EM ANDAMENTO
-- =====================================================================
-- Duelo no Casal: qualquer um dos dois cancela, como antes.
-- Duelo entre Casais: precisa de um "sim" de cada casal. O primeiro pedido
-- fica guardado na equipe; quando o outro casal também pede, cancela.
create or replace function public.cancel_active_challenge(p_challenge_id uuid, p_confirmation text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid    uuid := auth.uid();
  v_ch     public.challenges;
  v_team   public.challenge_teams;
  v_name   text;
  v_title  text;
  v_body   text;
  v_url    text := '/lobby';
begin
  if v_uid is null then
    raise exception 'Faça login para cancelar o desafio' using errcode = '42501';
  end if;

  -- Mesma regra do app: ignora maiúsculas e espaços sobrando.
  if lower(regexp_replace(trim(coalesce(p_confirmation, '')), '\s+', ' ', 'g')) <> 'cancelar desafio' then
    raise exception 'Digite "cancelar desafio" para confirmar' using errcode = 'P0001';
  end if;

  -- Trava a linha: se dois cancelarem juntos, o segundo vê o primeiro.
  select * into v_ch from public.challenges where id = p_challenge_id for update;
  if not found or not public.is_challenge_member(p_challenge_id) then
    raise exception 'Você não participa deste desafio' using errcode = 'P0001';
  end if;
  if v_ch.status <> 'active' then
    raise exception 'Este desafio não está em andamento' using errcode = 'P0001';
  end if;
  if v_ch.end_date < (now() at time zone v_ch.timezone)::date then
    raise exception 'Este desafio já terminou' using errcode = 'P0001';
  end if;

  select split_part(display_name, ' ', 1) into v_name from public.profiles where id = v_uid;

  if v_ch.mode = 'teams' then
    update public.challenge_teams t
       set cancel_requested_at = now(), cancel_requested_by = v_uid
      from public.challenge_members m
     where m.challenge_id = p_challenge_id and m.user_id = v_uid and t.id = m.team_id
       and t.cancel_requested_at is null
    returning t.* into v_team;
  end if;

  if exists (
    select 1 from public.challenge_teams
    where challenge_id = p_challenge_id and cancel_requested_at is null
  ) then
    -- Falta o "sim" do outro casal. O UPDATE sem mudança avisa os apps abertos.
    update public.challenges set status = status where id = p_challenge_id;
    if v_team.id is null then
      return;  -- meu casal já tinha pedido: não avisa de novo
    end if;
    v_title := format('🤔 %s quer cancelar o desafio', v_team.name);
    v_body  := format('"%s" só é cancelado se os dois casais concordarem. Toque para responder.', v_ch.name);
    v_url   := '/regras';
  else
    update public.challenges
       set status = 'cancelled', cancelled_at = now(), cancelled_by = v_uid
     where id = p_challenge_id;
    v_title := format('❌ %s cancelou o desafio', v_name);
    v_body  := format('"%s" foi encerrado. Que tal começar um novo?', v_ch.name);
  end if;

  -- Avisa os outros (sempre: não depende das preferências de notificação).
  perform private.send_push((
    select jsonb_agg(jsonb_build_object(
      'user_id', m.user_id, 'title', v_title, 'body', v_body, 'url', v_url, 'tag', 'cancel-' || p_challenge_id
    ))
    from public.challenge_members m
    where m.challenge_id = p_challenge_id and m.user_id <> v_uid
  ));
end;
$$;

-- O casal desiste do pedido de cancelamento.
create or replace function public.withdraw_cancel_request(p_challenge_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- Mesma trava do cancelamento: desistir e cancelar nunca se cruzam.
  perform 1 from public.challenges where id = p_challenge_id and status = 'active' for update;
  if not found then
    raise exception 'Este desafio não está em andamento' using errcode = 'P0001';
  end if;
  update public.challenge_teams t
     set cancel_requested_at = null, cancel_requested_by = null
    from public.challenge_members m
   where m.challenge_id = p_challenge_id and m.user_id = auth.uid() and t.id = m.team_id;
  if not found then
    raise exception 'Você não participa deste desafio' using errcode = 'P0001';
  end if;
  update public.challenges set status = status where id = p_challenge_id;
end;
$$;


-- =====================================================================
-- 8. PERMISSÕES DAS FUNÇÕES
-- =====================================================================
-- Funções novas nascem executáveis por PUBLIC: fecha tudo e libera só o
-- que o app chama.
revoke execute on function
  private.partner_of(uuid, uuid),
  private.insert_challenge(text, date, int, numeric, numeric, smallint, boolean, jsonb, text),
  private.insert_reward(uuid, public.reward_kind, jsonb),
  private.insert_team(uuid, jsonb),
  private.find_invite(text),
  private.invite_has_room(public.challenges, uuid),
  private.claim_invite(text),
  private.refresh_waiting_challenge(uuid),
  public.is_my_couple(uuid, uuid),
  public.create_teams_challenge(text, date, int, numeric, smallint, boolean, jsonb, jsonb, jsonb),
  public.get_invite_preview(text),
  public.join_as_rival_team(text, jsonb),
  public.leave_challenge(uuid),
  public.withdraw_cancel_request(uuid)
from public, anon, authenticated;

grant execute on function
  public.is_my_couple(uuid, uuid),
  public.create_teams_challenge(text, date, int, numeric, smallint, boolean, jsonb, jsonb, jsonb),
  public.get_invite_preview(text),
  public.join_as_rival_team(text, jsonb),
  public.leave_challenge(uuid),
  public.withdraw_cancel_request(uuid)
to authenticated;

notify pgrst, 'reload schema';
