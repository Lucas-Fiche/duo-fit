-- =====================================================================
-- DuoFit — Conquistas para sempre
-- =====================================================================
-- Antes, o Livro recomeçava a cada desafio. Agora a conquista é da pessoa:
-- fica gravada em user_achievements e continua lá em qualquer desafio, mesmo
-- que um check-in antigo seja removido.
--
-- - Ganhar de novo em outro desafio aumenta o contador (×2, ×3...).
-- - get_achievements continua calculando o progresso do desafio na tela. O que
--   ela mostra como pronto é gravado aqui.
-- - O histórico entra no fim deste arquivo, já marcado como visto.
--
-- Precisa da 20261231060000. Rodar de novo não duplica nada.
-- =====================================================================


-- =====================================================================
-- 1. TABELA
-- =====================================================================
create table if not exists public.user_achievements (
  id               bigint generated always as identity primary key,
  user_id          uuid not null references public.profiles (id) on delete cascade,
  achievement_key  text not null,
  -- Do casal ou de duelo: cada um dos dois guarda a sua linha.
  is_couple        boolean not null,
  -- Com quem foi ganha (só nas do casal). Nunca sai do banco.
  partner_id       uuid references public.profiles (id) on delete set null,
  -- Desafio apagado não leva a medalha junto.
  challenge_id     uuid references public.challenges (id) on delete set null,
  unlocked_at      timestamptz not null,
  -- Nulo = ainda não comemorada.
  seen_at          timestamptz,
  unique (user_id, achievement_key, challenge_id)
);

-- Sem policy e sem grant de propósito: o app só chega aqui pelas funções abaixo.
alter table public.user_achievements enable row level security;
revoke all on public.user_achievements from public, anon, authenticated;


-- =====================================================================
-- 2. GRAVAR O QUE FOI CONQUISTADO
-- =====================================================================
-- Grava, para mim e meu parceiro(a), o que já está pronto num desafio.
-- p_seen_at preenchido = entra sem comemoração (usado no histórico).
create or replace function private.record_achievements(p_challenge_id uuid, p_seen_at timestamptz default null)
returns void
language sql volatile security definer set search_path = ''
as $$
  insert into public.user_achievements
    (user_id, achievement_key, is_couple, partner_id, challenge_id, unlocked_at, seen_at)
  select u.user_id, e.key, e.owner is null, u.partner_id, e.challenge_id, e.at, p_seen_at
  from (
    select g.achievement_key as key, g.user_id as owner, p_challenge_id as challenge_id, g.unlocked_at as at
    from public.get_achievements(p_challenge_id) g
    where g.unlocked_at is not null
      and g.achievement_key not in ('vitoria_na_arena', 'virada_epica', 'no_limite', 'invictos')
    union all
    -- As vitórias contam uma por duelo (mesmas regras de get_achievements).
    select v.key, null, d.challenge_id, d.ended_at
    from public.get_couple_duels(p_challenge_id) d
    cross join lateral (values
      ('vitoria_na_arena', true),
      ('virada_epica',     d.was_behind),
      ('no_limite',        d.margin < 10),
      ('invictos',         d.always_synced)
    ) v (key, earned)
    where d.won and v.earned
  ) e
  join lateral (
    select cm.user_id,
           case when e.owner is null then private.partner_of(p_challenge_id, cm.user_id) end as partner_id
    from public.challenge_members cm
    where cm.challenge_id = p_challenge_id
      and public.is_my_couple(p_challenge_id, cm.user_id)
      and (e.owner is null or e.owner = cm.user_id)
  ) u on true
  -- "Primeira vez" e somas de vida inteira só acontecem uma vez: por pessoa nas
  -- individuais, por casal nas outras (com outro parceiro, vale de novo).
  where not (
    e.key in ('first_step', 'clube_50', 'first_together', 'estreia_na_arena', 'rivalidade_saudavel')
    and exists (
      select 1 from public.user_achievements a
      where a.user_id = u.user_id and a.achievement_key = e.key
        and a.partner_id is not distinct from u.partner_id
    )
  )
  on conflict (user_id, achievement_key, challenge_id) do nothing;
$$;


-- =====================================================================
-- 3. LER O LIVRO
-- =====================================================================
-- Atualiza os registros e devolve as medalhas: as minhas e as individuais do
-- meu parceiro(a) atual. As do casal que o parceiro ganhou com outra pessoa e a
-- Disciplina na Balança dele nunca aparecem. user_id nulo = do casal (a minha).
create or replace function public.sync_achievements(p_challenge_id uuid)
returns table (
  achievement_key    text,
  user_id            uuid,
  times              int,            -- quantas vezes ganhou
  first_unlocked_at  timestamptz,
  last_unlocked_at   timestamptz,
  is_new             boolean,        -- minha e ainda não comemorada
  in_challenge       timestamptz[]   -- as que saíram durante este desafio (Feed)
)
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_me        uuid := auth.uid();
  v_partner   uuid := private.partner_of(p_challenge_id, v_me);
  v_challenge uuid;
begin
  -- O desafio na tela, o outro em andamento e os que acabaram há pouco (a
  -- conquista de duelo só sai quando ele termina).
  for v_challenge in
    select ch.id
    from public.challenge_members cm
    join public.challenges ch on ch.id = cm.challenge_id
    where cm.user_id = v_me
      and (ch.id = p_challenge_id
           or (ch.status = 'active' and ch.end_date >= public.local_moment(now(), ch.timezone)::date - 7))
    order by ch.start_date, ch.id
  loop
    perform private.record_achievements(v_challenge);
  end loop;

  return query
  select a.achievement_key,
         case when a.is_couple then null else a.user_id end,
         -- O mesmo treino publicado nos dois desafios é um momento só: conta uma vez.
         count(distinct a.unlocked_at)::int,
         min(a.unlocked_at),
         max(a.unlocked_at),
         bool_or(a.user_id = v_me and a.seen_at is null),
         coalesce(array_agg(distinct a.unlocked_at) filter (
           where (not a.is_couple or a.partner_id is not distinct from v_partner)
             and (a.challenge_id = ch.id
                  -- As que somam todos os desafios entram pela data.
                  or (a.achievement_key in ('estreia_na_arena', 'vitoria_na_arena', 'virada_epica', 'no_limite',
                                            'invictos', 'rivalidade_saudavel', 'clube_50')
                      and public.local_moment(a.unlocked_at, ch.timezone)::date between ch.start_date and ch.end_date + 1))
         ), '{}')
  from public.challenges ch
  join public.challenge_members me on me.challenge_id = ch.id and me.user_id = v_me
  join public.user_achievements a
    on a.user_id = v_me
    or (a.user_id = v_partner and not a.is_couple and a.achievement_key <> 'disciplina_balanca')
  where ch.id = p_challenge_id
  group by a.achievement_key, a.is_couple, a.user_id;
end;
$$;

-- O Livro inteiro: progresso neste desafio + medalhas de sempre. Quem não
-- participa do desafio não recebe nada. target nulo = medalha que é minha, mas
-- que este desafio não disputa (ex.: Meta Batida num Duelo entre Casais).
create or replace function public.get_achievement_book(p_challenge_id uuid)
returns table (
  achievement_key    text,
  user_id            uuid,
  progress           numeric,
  target             numeric,
  times              int,
  first_unlocked_at  timestamptz,
  last_unlocked_at   timestamptz,
  is_new             boolean,
  in_challenge       timestamptz[]
)
language sql volatile set search_path = ''
as $$
  select coalesce(g.achievement_key, m.achievement_key), coalesce(g.user_id, m.user_id),
         coalesce(g.progress, 0), g.target,
         coalesce(m.times, 0), m.first_unlocked_at, m.last_unlocked_at,
         coalesce(m.is_new, false), coalesce(m.in_challenge, '{}')
  from (
    select a.* from public.get_achievements(p_challenge_id) a
    where exists (
      select 1 from public.challenge_members cm
      where cm.challenge_id = p_challenge_id and cm.user_id = auth.uid()
    )
  ) g
  full join public.sync_achievements(p_challenge_id) m
    on m.achievement_key = g.achievement_key
   and coalesce(m.user_id, '00000000-0000-0000-0000-000000000000') = coalesce(g.user_id, '00000000-0000-0000-0000-000000000000');
$$;

-- Fechou a comemoração: não mostra de novo, nem em outro aparelho.
create or replace function public.mark_achievement_seen(p_key text)
returns void
language sql volatile security definer set search_path = ''
as $$
  update public.user_achievements a
     set seen_at = now()
   where a.user_id = auth.uid() and a.achievement_key = p_key and a.seen_at is null;
$$;


-- =====================================================================
-- 4. PERMISSÕES
-- =====================================================================
revoke execute on function private.record_achievements(uuid, timestamptz) from public, anon, authenticated;
revoke execute on function
  public.sync_achievements(uuid),
  public.get_achievement_book(uuid),
  public.mark_achievement_seen(text)
from public, anon, authenticated;
grant execute on function
  public.sync_achievements(uuid),
  public.get_achievement_book(uuid),
  public.mark_achievement_seen(text)
to authenticated;


-- =====================================================================
-- 5. HISTÓRICO
-- =====================================================================
-- As funções acima usam auth.uid(): aqui o bloco "vira" cada participante, do
-- desafio mais antigo ao mais novo. Só vale dentro desta transação.
do $$
declare
  r record;
begin
  for r in
    select cm.user_id, ch.id as challenge_id
    from public.challenges ch
    join public.challenge_members cm on cm.challenge_id = ch.id
    where ch.status <> 'waiting'
    order by ch.start_date, ch.id, cm.user_id
  loop
    perform set_config('request.jwt.claim.sub', r.user_id::text, true);
    perform private.record_achievements(r.challenge_id, now());
  end loop;
  perform set_config('request.jwt.claim.sub', '', true);
end $$;

notify pgrst, 'reload schema';
