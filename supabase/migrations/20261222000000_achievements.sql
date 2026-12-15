-- =====================================================================
-- DuoFit — Livro de Conquistas
--
-- As conquistas NÃO ficam guardadas numa tabela: esta função calcula
-- tudo a partir do histórico do desafio (check-ins, cutucadas e meta).
-- Assim elas nunca ficam fora de sincronia, conquistas antigas já
-- aparecem com a data real e, se um check-in for apagado, a conquista
-- acompanha.
--
-- Uma linha por conquista:
--   - do casal: user_id = null (uma linha só);
--   - individuais: uma linha por membro.
-- progress / target alimentam a mini barra (ex.: 3 de 7) e unlocked_at
-- é o momento em que a meta foi atingida (null = ainda bloqueada).
--
-- SECURITY INVOKER (padrão), como get_scoreboard: a RLS garante que só
-- os membros do desafio enxerguem algo.
-- Pode ser rodada mais de uma vez sem erro.
-- =====================================================================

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

  -- ---------------------------------------------------------------
  -- Conquistas do casal
  -- ---------------------------------------------------------------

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

  -- ---------------------------------------------------------------
  -- Conquistas individuais
  -- ---------------------------------------------------------------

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

  -- Polivalente: 3 modalidades de treino diferentes.
  modalities as (
    select f.user_id, count(*) as n, (array_agg(f.at order by f.at))[3] as at
    from (
      select w.user_id, w.activity_id, min(w.created_at) as at
      from workouts w
      group by w.user_id, w.activity_id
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

  -- ---------------------------------------------------------------
  -- Resultado
  -- ---------------------------------------------------------------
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

-- Só o usuário logado chama (o Supabase dá EXECUTE a todos por padrão).
revoke execute on function public.get_achievements(uuid) from public, anon, authenticated;
grant execute on function public.get_achievements(uuid) to authenticated;

notify pgrst, 'reload schema';
