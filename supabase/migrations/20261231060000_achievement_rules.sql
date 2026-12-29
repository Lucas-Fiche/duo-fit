-- =====================================================================
-- DuoFit — Conquistas: De Volta ao Jogo e novas regras de duelo
-- =====================================================================
-- - Nova individual: De Volta ao Jogo (check-in depois de 5 dias parado).
-- - Estreia na Arena: no 1º check-in do duelo (antes, só ao concluir o duelo).
-- - No Limite: vencer por menos de 10 pontos (antes, por exatamente 1).
-- - Virada Épica: vencer depois de fechar uma SEMANA atrás (antes, um dia).
--
-- Precisa da 20261231050000. Nada é gravado: vale para o histórico na hora.
-- =====================================================================


-- =====================================================================
-- 1. DUELOS CONCLUÍDOS DO CASAL
-- =====================================================================
-- Uma linha por Duelo entre Casais que terminou e em que eu e meu parceiro(a)
-- do desafio informado formamos o mesmo casal. Cancelado não conta. Sem
-- "security definer": a RLS só deixa ler desafios de que eu participo.
create or replace function public.get_couple_duels(p_challenge_id uuid)
returns table (
  challenge_id  uuid,
  ended_at      timestamptz,
  won           boolean,
  margin        numeric,   -- pontos do meu casal menos os do adversário
  was_behind    boolean,   -- fechou alguma semana do duelo atrás no placar
  always_synced boolean    -- os dois treinaram em todos os dias
)
language sql stable set search_path = ''
as $$
  with couple as (
    select cm.user_id from public.challenge_members cm
    where cm.challenge_id = p_challenge_id and public.is_my_couple(p_challenge_id, cm.user_id)
  ),
  duels as (
    select ch.id, ch.start_date, ch.end_date, ch.duration_days, ch.together_bonus_pts, min(m.team_id::text)::uuid as team_id,
           -- Termina à meia-noite depois do último dia (que ainda conta inteiro).
           (ch.end_date + 1)::timestamp at time zone ch.timezone as ended_at
    from public.challenges ch
    join public.challenge_members m on m.challenge_id = ch.id
    join couple k on k.user_id = m.user_id
    where ch.mode = 'teams' and ch.status = 'active'
      and ch.end_date < public.local_moment(now(), ch.timezone)::date
    group by ch.id
    -- Os dois participaram, e do mesmo lado.
    having count(*) = 2 and count(distinct m.team_id) = 1
  ),
  -- Pontos de cada casal por dia, com a regra de get_team_scoreboard.
  team_days as (
    select d.id, x.local_date, m.team_id = d.team_id as is_mine,
           sum(x.competitive_points) + case when bool_or(x.trained_together) then d.together_bonus_pts else 0 end as pts,
           count(distinct x.user_id) filter (where x.kind = 'activity' and x.is_workout) = 2 as synced
    from duels d
    join public.challenge_members m on m.challenge_id = d.id
    join public.check_ins x on x.challenge_id = d.id and x.user_id = m.user_id
    group by d.id, d.team_id, d.together_bonus_pts, m.team_id, x.local_date
  ),
  days as (
    select t.id, t.local_date,
           sum(case when t.is_mine then t.pts else -t.pts end) as diff,
           bool_or(t.is_mine and t.synced) as my_sync,
           bool_or(not t.is_mine and t.synced) as rival_sync
    from team_days t
    group by t.id, t.local_date
  ),
  totals as (
    select y.id, sum(y.diff) as margin,
           count(*) filter (where y.my_sync) as my_sync_days,
           count(*) filter (where y.rival_sync) as rival_sync_days
    from days y
    group by y.id
  ),
  -- Placar acumulado no fim de cada semana do duelo (7º dia, 14º...), sem a do
  -- último dia, que já é o resultado. Negativo = o casal fechou a semana atrás.
  weeks as (
    select d.id, bool_or(s.lead < 0) as was_behind
    from duels d
    cross join lateral generate_series(d.start_date + 6, d.end_date - 1, interval '7 days') w (last_day)
    cross join lateral (
      select sum(y.diff) as lead from days y where y.id = d.id and y.local_date <= w.last_day::date
    ) s
    group by d.id
  )
  select d.id, d.ended_at,
         -- Mais pontos; no empate, mais dias em que os dois treinaram.
         coalesce(t.margin > 0 or (t.margin = 0 and t.my_sync_days > t.rival_sync_days), false),
         coalesce(t.margin, 0),
         coalesce(w.was_behind, false),
         coalesce(t.my_sync_days = d.duration_days, false)
  from duels d
  left join totals t on t.id = d.id
  left join weeks w on w.id = d.id;
$$;


-- =====================================================================
-- 2. CONQUISTAS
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
    select ch.id, ch.timezone, ch.coop_goal_pts, ch.together_bonus_pts, ch.weekly_weight_enabled,
           t.today,
           -- Semana do desafio (S1, S2...), como na pesagem.
           greatest(1, (t.today - ch.start_date) / 7 + 1) as current_week,
           exists (select 1 from public.activities a where a.challenge_id = ch.id and a.is_water) as has_water
    from public.challenges ch
    cross join lateral (select public.local_moment(now(), ch.timezone)::date as today) t
    where ch.id = p_challenge_id
  ),
  members as (
    select cm.user_id from public.challenge_members cm
    where cm.challenge_id = p_challenge_id and public.is_my_couple(p_challenge_id, cm.user_id)
  ),
  ci as (
    select x.* from public.check_ins x
    join members m on m.user_id = x.user_id
    where x.challenge_id = p_challenge_id
  ),
  workouts as (
    select w.* from ci w where w.kind = 'activity' and w.is_workout
  ),

  -- Dias com treino ----------------------------------------------------

  -- at2 = 2º treino do mesmo dia (Dobradinha).
  workout_days as (
    select w.user_id, w.local_date, min(w.created_at) as at,
           (array_agg(w.created_at order by w.created_at))[2] as at2
    from workouts w
    group by w.user_id, w.local_date
  ),
  -- Dupla completa (2/2): dias em que os dois treinaram. O dia "fecha" no 1º
  -- treino de quem treinou por último.
  sync_days as (
    select f.local_date, max(f.at) as at
    from workout_days f
    group by f.local_date
    having count(*) = 2
  ),

  -- Conquistas do casal ------------------------------------------------

  -- Primeiro Treino Juntos: 1º check-in com "treinamos juntos".
  together as (
    select count(*) as n, min(t.created_at) as at from ci t where t.trained_together
  ),

  -- Sintonia Fina (7 dias, seguidos ou não) e Salva-Vidas (a dupla só fechou
  -- o dia das 21h em diante).
  sync as (
    select count(*) as n, (array_agg(s.at order by s.at))[7] as at,
           min(s.at) filter (where public.local_moment(s.at, c.timezone)::time >= time '21:00') as late_at
    from sync_days s cross join c
  ),

  -- Final de Semana a Dois: dupla completa no sábado e no domingo seguinte.
  sync_weekend as (
    select min(sun.at) as at
    from sync_days sat
    join sync_days sun on sun.local_date = sat.local_date + 1
    where extract(isodow from sat.local_date) = 6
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

  -- Conquistas de duelo (somam todos os duelos do casal) ------------------
  -- Estreia na Arena: o 1º check-in de um dos dois num Duelo entre Casais em que
  -- formam o mesmo casal. Vale já durante o duelo.
  debut as (
    select min(x.created_at) as at
    from members k
    join public.challenge_members me on me.user_id = k.user_id
    join public.challenges ch on ch.id = me.challenge_id and ch.mode = 'teams'
    join public.check_ins x on x.challenge_id = ch.id and x.user_id = k.user_id and x.kind = 'activity'
    where exists (
      select 1 from public.challenge_members o
      join members p on p.user_id = o.user_id
      where o.challenge_id = ch.id and o.team_id = me.team_id and o.user_id <> me.user_id
    )
  ),
  -- As outras só saem com o duelo concluído.
  duels as (
    select count(*) as n,
           (array_agg(d.ended_at order by d.ended_at))[3] as at3,
           min(d.ended_at) filter (where d.won) as won_at,
           min(d.ended_at) filter (where d.won and d.was_behind) as comeback_at,
           min(d.ended_at) filter (where d.won and d.margin < 10) as close_at,
           min(d.ended_at) filter (where d.won and d.always_synced) as synced_at
    from public.get_couple_duels(p_challenge_id) d
  ),

  -- Sequências ----------------------------------------------------------

  -- Tudo que pede "N seguidos" vira um número por dia (ou semana). now_n é o
  -- de hoje. user_id nulo = do casal.
  marks as (
    -- Mesma regra do placar: dia ativo = treino OU Day Off não estornado.
    select 'active' as kind, a.user_id, a.local_date - date '2000-01-01' as n, min(a.created_at) as at,
           c.today - date '2000-01-01' as now_n
    from ci a cross join c
    where (a.kind = 'activity' and a.is_workout) or (a.kind = 'day_off' and a.refunded_at is null)
    group by a.user_id, a.local_date, c.today
    union all
    -- Meta de Água: o check-in só existe se a meta daquele dia foi batida.
    select 'water', w.user_id, w.local_date - date '2000-01-01', min(w.created_at), c.today - date '2000-01-01'
    from ci w
    join public.activities a on a.id = w.activity_id and a.is_water
    cross join c
    group by w.user_id, w.local_date, c.today
    union all
    select 'sync', null, s.local_date - date '2000-01-01', s.at, c.today - date '2000-01-01'
    from sync_days s cross join c
    union all
    -- Pesagem: só as MINHAS semanas e só a data. O peso não entra na conta, e o
    -- progresso do parceiro nem sai do banco (a RLS de weight_logs também barra).
    select 'weight', w.user_id, w.week_number, w.created_at, c.current_week
    from public.weight_logs w cross join c
    where w.challenge_id = p_challenge_id and w.user_id = auth.uid()
  ),
  -- "Gaps and islands": o número menos row_number() dá o mesmo grp para dias
  -- seguidos; pos é a posição do dia dentro da sequência.
  islands as (
    select k.*, k.n - row_number() over (partition by k.kind, k.user_id order by k.n) as grp
    from marks k
  ),
  island_marks as (
    select i.kind, i.user_id, i.at, i.now_n,
           row_number() over (partition by i.kind, i.user_id, i.grp order by i.n) as pos,
           count(*) over (partition by i.kind, i.user_id, i.grp) as len,
           max(i.n) over (partition by i.kind, i.user_id, i.grp) as last_n
    from islands i
  ),
  streaks as (
    select d.kind, d.user_id,
           -- Sequência atual: termina hoje ou ontem (hoje ainda dá para treinar).
           coalesce(max(d.len) filter (where d.last_n >= d.now_n - 1), 0) as current_len,
           min(d.at) filter (where d.pos = 4)  as at4,
           min(d.at) filter (where d.pos = 7)  as at7,
           min(d.at) filter (where d.pos = 30) as at30
    from island_marks d
    group by d.kind, d.user_id
  ),

  -- Conquistas individuais ---------------------------------------------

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

  -- Clube dos 50: treinos de todos os desafios, não só deste. O mesmo treino
  -- publicado nos dois desafios conta uma vez (mesma modalidade no mesmo dia).
  lifetime as (
    select f.user_id, count(*) as n, (array_agg(f.at order by f.at))[50] as at
    from (
      select x.user_id, min(x.created_at) as at
      from public.check_ins x
      join members m on m.user_id = x.user_id
      where x.kind = 'activity' and x.is_workout
      group by x.user_id, x.local_date, lower(coalesce(x.modality_name, x.activity_id::text))
    ) f
    group by f.user_id
  ),

  -- Dobradinha e Fim de Semana Ativo (sábado e o domingo seguinte).
  day_feats as (
    select d.user_id, min(d.at2) as double_at,
           min(sun.at) filter (where extract(isodow from d.local_date) = 6) as weekend_at
    from workout_days d
    left join workout_days sun on sun.user_id = d.user_id and sun.local_date = d.local_date + 1
    group by d.user_id
  ),

  -- De Volta ao Jogo: check-in depois de 5 dias inteiros sem nenhum. Day Off não
  -- é check-in: quem descansou nesses dias também está voltando.
  comebacks as (
    select g.user_id, min(g.at) as at
    from (
      select x.user_id, min(x.created_at) as at,
             x.local_date - lag(x.local_date) over (partition by x.user_id order by x.local_date) as gap
      from ci x
      where x.kind = 'activity'
      group by x.user_id, x.local_date
    ) g
    where g.gap > 5
    group by g.user_id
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
           -- O dia de treino vira às 4h: das 4h às 7h é Madrugador; das 20h às 4h,
           -- Coruja da Academia (quem posta à 0h30 está registrando o treino da noite).
           min(x.created_at) filter (
             where x.kind = 'activity' and x.is_workout and l.clock >= time '04:00' and l.clock < time '07:00'
           ) as early_at,
           min(x.created_at) filter (
             where x.kind = 'activity' and x.is_workout and (l.clock >= time '20:00' or l.clock < time '04:00')
           ) as night_at
    from members m
    cross join c
    left join ci x on x.user_id = m.user_id
    left join lateral (select public.local_moment(x.created_at, c.timezone)::time as clock) l on true
    group by m.user_id
  )

  -- Resultado ------------------------------------------------------------
  -- Do casal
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
   where c.coop_goal_pts is not null
  union all
  select 'grudados_no_ritmo', null,
         (case when s.at30 is not null then 30 else least(coalesce(s.current_len, 0), 30) end)::numeric, 30, s.at30
    from c left join streaks s on s.kind = 'sync'
  union all
  select 'fim_de_semana_a_dois', null, (case when w.at is null then 0 else 1 end)::numeric, 1, w.at
    from sync_weekend w, c
  union all
  select 'salva_vidas', null, (case when s.late_at is null then 0 else 1 end)::numeric, 1, s.late_at
    from sync s, c

  -- De duelo (também do casal)
  union all
  select v.key, null, least(v.n, v.target)::numeric, v.target::numeric, v.at
    from c cross join duels d cross join debut b
    cross join lateral (values
      ('estreia_na_arena',    num_nonnulls(b.at),          1, b.at),
      ('vitoria_na_arena',    num_nonnulls(d.won_at),      1, d.won_at),
      ('virada_epica',        num_nonnulls(d.comeback_at), 1, d.comeback_at),
      ('no_limite',           num_nonnulls(d.close_at),    1, d.close_at),
      ('invictos',            num_nonnulls(d.synced_at),   1, d.synced_at),
      ('rivalidade_saudavel', d.n,                         3, d.at3)
    ) v (key, n, target, at)

  -- Individuais
  union all
  select 'first_step', p.user_id, least(p.activities, 1)::numeric, 1, p.first_activity_at
    from per_user p
  union all
  select 'streak_7', p.user_id,
         (case when s.at7 is not null then 7 else least(coalesce(s.current_len, 0), 7) end)::numeric, 7, s.at7
    from per_user p left join streaks s on s.kind = 'active' and s.user_id = p.user_id
  union all
  select 'streak_30', p.user_id,
         (case when s.at30 is not null then 30 else least(coalesce(s.current_len, 0), 30) end)::numeric, 30, s.at30
    from per_user p left join streaks s on s.kind = 'active' and s.user_id = p.user_id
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
    from per_user p
  union all
  select 'coruja_academia', p.user_id, (case when p.night_at is null then 0 else 1 end)::numeric, 1, p.night_at
    from per_user p
  union all
  select 'dobradinha', p.user_id, (case when f.double_at is null then 0 else 1 end)::numeric, 1, f.double_at
    from per_user p left join day_feats f on f.user_id = p.user_id
  union all
  -- Só em desafio com Meta de Água.
  select 'tanque_cheio', p.user_id,
         (case when s.at7 is not null then 7 else least(coalesce(s.current_len, 0), 7) end)::numeric, 7, s.at7
    from c cross join per_user p left join streaks s on s.kind = 'water' and s.user_id = p.user_id
   where c.has_water
  union all
  -- Só em desafio com pesagem semanal, e só a MINHA linha: nunca a do parceiro.
  select 'disciplina_balanca', m.user_id,
         (case when s.at4 is not null then 4 else least(coalesce(s.current_len, 0), 4) end)::numeric, 4, s.at4
    from c cross join members m left join streaks s on s.kind = 'weight' and s.user_id = m.user_id
   where c.weekly_weight_enabled and m.user_id = auth.uid()
  union all
  select 'fim_de_semana_ativo', p.user_id, (case when f.weekend_at is null then 0 else 1 end)::numeric, 1, f.weekend_at
    from per_user p left join day_feats f on f.user_id = p.user_id
  union all
  select 'clube_50', p.user_id, least(coalesce(l.n, 0), 50)::numeric, 50, l.at
    from per_user p left join lifetime l on l.user_id = p.user_id
  union all
  select 'de_volta_ao_jogo', p.user_id, (case when b.at is null then 0 else 1 end)::numeric, 1, b.at
    from per_user p left join comebacks b on b.user_id = p.user_id;
$$;

notify pgrst, 'reload schema';
