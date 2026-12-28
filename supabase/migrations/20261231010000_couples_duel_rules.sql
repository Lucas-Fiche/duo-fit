-- =====================================================================
-- DuoFit — Duelo entre Casais (2/2): check-ins, placar e avisos
-- =====================================================================
-- As funções abaixo já existiam e supunham "o outro membro = parceiro".
-- Com 4 pessoas isso creditaria o Treino em Casal a um adversário. Agora
-- todas usam private.partner_of / public.is_my_couple (parte 1), e o
-- resultado no Duelo no Casal é o mesmo de antes.
-- =====================================================================


-- =====================================================================
-- 1. DADOS DO CHECK-IN QUE SÓ O CASAL VÊ
-- =====================================================================
-- A meta de água sai do peso (35 ml/kg): quem vê os litros deduz o peso. O
-- motivo do Day Off também é íntimo. A RLS protege linhas, não colunas, e o
-- Realtime entrega a linha inteira; por isso eles moram nesta tabela.
-- check_ins.water_ml e day_off_reason seguem sendo a ENTRADA (o app grava
-- ali e o trigger traz para cá). No Duelo no Casal continuam preenchidas
-- também lá, para a versão 1.0 do app; podem sair numa migration futura.
create table public.check_in_details (
  -- Deferrable: o trigger grava os detalhes antes de a linha do check-in existir.
  check_in_id     uuid primary key references public.check_ins (id) on delete cascade deferrable initially deferred,
  water_ml        integer,
  day_off_reason  text
);

alter table public.check_in_details enable row level security;
create policy check_in_details_select on public.check_in_details
  for select to authenticated
  using (exists (
    select 1 from public.check_ins ci
    where ci.id = check_in_id and public.is_my_couple(ci.challenge_id, ci.user_id)
  ));

revoke all on public.check_in_details from anon, authenticated;
grant select on public.check_in_details to authenticated;
grant all on public.check_in_details to service_role;

-- Check-ins que já existem.
insert into public.check_in_details (check_in_id, water_ml, day_off_reason)
select id, water_ml, day_off_reason from public.check_ins
where water_ml is not null or day_off_reason is not null;


-- =====================================================================
-- 2. CHECK-INS
-- =====================================================================
-- 2.1 Validação do check-in (igual à 20261226000000, com o parceiro do casal
-- e os dados íntimos em check_in_details).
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
  v_partner uuid := private.partner_of(new.challenge_id, new.user_id);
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
    raise exception 'O desafio ainda não começou: aguardando todos entrarem' using errcode = 'P0001';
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
      if v_partner is not null then
        perform pg_advisory_xact_lock(hashtext('checkin:' || least(new.user_id, v_partner)::text || ':' || v_today::text));
        perform pg_advisory_xact_lock(hashtext('checkin:' || greatest(new.user_id, v_partner)::text || ':' || v_today::text));
      end if;
    end if;

    -- Fila por pessoa + dia: dois check-ins publicados ao mesmo tempo pela
    -- mesma pessoa são gravados um depois do outro, e o segundo já enxerga
    -- o primeiro (limite da modalidade e placar sempre certos).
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

    -- Placar individual: só o 1º check-in da categoria no dia pontua no placar competitivo.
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
        and ci.user_id = v_partner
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

  -- Dados que só o casal pode ver (ver a seção 1). Entre casais eles saem do
  -- check-in, que os adversários também leem.
  if new.water_ml is not null or new.day_off_reason is not null then
    insert into public.check_in_details (check_in_id, water_ml, day_off_reason)
    values (new.id, new.water_ml, new.day_off_reason);
    if v_ch.mode = 'teams' then
      new.water_ml       := null;
      new.day_off_reason := null;
    end if;
  end if;

  return new;
end;
$$;

-- 2.2 Cópia do treino junto: só para o parceiro(a) do casal.
create or replace function private.mirror_together_check_in()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_partner uuid := private.partner_of(new.challenge_id, new.user_id);
begin
  -- Só o original de um treino junto (a cópia não gera outra cópia).
  if new.kind <> 'activity' or not new.trained_together or new.source_check_in_id is not null then
    return null;
  end if;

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

-- 2.3 Remover o próprio check-in.
create or replace function public.delete_check_in(p_check_in_id uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_ci      public.check_ins;
  v_ch      public.challenges;
  v_partner uuid;
  v_used    int;
begin
  if v_uid is null then
    raise exception 'Não autenticado' using errcode = '28000';
  end if;

  select * into v_ci from public.check_ins where id = p_check_in_id for update;
  -- Check-in de outra pessoa responde igual a inexistente.
  if not found or v_ci.user_id <> v_uid then
    raise exception 'Check-in não encontrado' using errcode = 'P0001';
  end if;
  if v_ci.kind <> 'activity' then
    raise exception 'Só dá para remover check-ins de atividade' using errcode = 'P0001';
  end if;

  select * into v_ch from public.challenges where id = v_ci.challenge_id;
  if v_ch.status <> 'active' or (now() at time zone v_ch.timezone)::date > v_ch.end_date then
    raise exception 'O desafio já terminou: os check-ins não podem mais ser removidos' using errcode = 'P0001';
  end if;

  -- Mesmas travas do insert (pessoa + dia; os dois, na mesma ordem, se for
  -- treino junto): uma remoção nunca cruza com um check-in sendo publicado.
  if v_ci.trained_together then
    v_partner := private.partner_of(v_ci.challenge_id, v_uid);
  end if;
  if v_partner is not null then
    perform pg_advisory_xact_lock(hashtext('checkin:' || least(v_uid, v_partner)::text || ':' || v_ci.local_date::text));
    perform pg_advisory_xact_lock(hashtext('checkin:' || greatest(v_uid, v_partner)::text || ':' || v_ci.local_date::text));
  end if;
  perform pg_advisory_xact_lock(hashtext('checkin:' || v_uid::text || ':' || v_ci.local_date::text));

  -- Treino em Casal ------------------------------------------------------
  if v_ci.source_check_in_id is not null then
    -- Removendo a minha cópia: o treino de quem publicou deixa de ser "junto".
    update public.check_ins set trained_together = false where id = v_ci.source_check_in_id;
  elsif v_ci.trained_together then
    -- Removendo o original: a cópia do parceiro fica, como treino individual.
    -- Soltar o vínculo ANTES do delete evita o cascade apagar a cópia.
    update public.check_ins
       set source_check_in_id = null,
           trained_together   = false,
           photo_path         = case when photo_path = v_ci.photo_path then null else photo_path end
     where source_check_in_id = v_ci.id;
  end if;

  delete from public.check_ins where id = v_ci.id;

  -- Placar Competitivo: o próximo da mesma categoria no dia herda a pontuação.
  if v_ci.competitive_points > 0 then
    update public.check_ins set competitive_points = points
     where id = (
       select ci.id from public.check_ins ci
       where ci.user_id = v_uid and ci.challenge_id = v_ci.challenge_id
         and ci.kind = 'activity' and ci.activity_id = v_ci.activity_id
         and ci.local_date = v_ci.local_date
       order by ci.created_at
       limit 1
     );
  end if;

  -- Day Off estornado volta a valer se o dia ficou sem treino.
  if v_ci.is_workout and not exists (
    select 1 from public.check_ins ci
    where ci.user_id = v_uid and ci.challenge_id = v_ci.challenge_id
      and ci.kind = 'activity' and ci.is_workout and ci.local_date = v_ci.local_date
  ) then
    select count(*) into v_used from public.check_ins
    where challenge_id = v_ci.challenge_id and user_id = v_uid
      and kind = 'day_off' and refunded_at is null;
    if v_used < v_ch.immunity_cards_per_person then
      update public.check_ins set refunded_at = null
       where challenge_id = v_ci.challenge_id and user_id = v_uid
         and kind = 'day_off' and local_date = v_ci.local_date and refunded_at is not null;
    end if;
  end if;

  -- Foto para o app apagar: só se for da minha pasta e ninguém mais usar.
  if v_ci.photo_path is not null
     and v_ci.photo_path like v_ci.challenge_id::text || '/' || v_uid::text || '/%'
     and not exists (select 1 from public.check_ins where photo_path = v_ci.photo_path) then
    return v_ci.photo_path;
  end if;
  return null;
end;
$$;


-- =====================================================================
-- 3. CUTUCADA: SÓ DENTRO DO CASAL
-- =====================================================================
create or replace function public.nudges_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.to_user is distinct from private.partner_of(new.challenge_id, new.from_user) then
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


-- =====================================================================
-- 4. PLACAR DO DUELO ENTRE CASAIS
-- =====================================================================
-- Um total por casal: pontos dos dois + bônus de Treino Junto (1x por dia).
-- together_days e sync_days (dias em que os dois treinaram) contam por
-- casal; sync_days é o critério de desempate. SECURITY INVOKER: só membros
-- do desafio enxergam as linhas.
create function public.get_team_scoreboard(p_challenge_id uuid)
returns table (
  team_id         uuid,
  members_points  numeric,
  together_days   int,
  bonus_points    numeric,
  total_points    numeric,
  sync_days       int
)
language sql stable set search_path = ''
as $$
  with ci as (
    select m.team_id, x.*
    from public.challenge_members m
    join public.check_ins x on x.challenge_id = m.challenge_id and x.user_id = m.user_id
    where m.challenge_id = p_challenge_id
  ),
  points as (
    select ci.team_id, sum(ci.competitive_points) as pts,
           count(distinct ci.local_date) filter (where ci.trained_together)::int as together
    from ci group by ci.team_id
  ),
  sync as (
    select d.team_id, count(*)::int as days
    from (
      select ci.team_id, ci.local_date from ci
      where ci.kind = 'activity' and ci.is_workout
      group by ci.team_id, ci.local_date
      having count(distinct ci.user_id) = 2
    ) d
    group by d.team_id
  )
  select t.id,
         coalesce(p.pts, 0),
         coalesce(p.together, 0),
         coalesce(p.together, 0) * c.together_bonus_pts,
         coalesce(p.pts, 0) + coalesce(p.together, 0) * c.together_bonus_pts,
         coalesce(s.days, 0)
  from public.challenge_teams t
  join public.challenges c on c.id = t.challenge_id
  left join points p on p.team_id = t.id
  left join sync s   on s.team_id = t.id
  where t.challenge_id = p_challenge_id
  order by t.created_at;
$$;


-- =====================================================================
-- 5. NÚMEROS E CONQUISTAS DO MEU CASAL
-- =====================================================================
-- 5.1 Estatísticas.
create or replace function public.get_challenge_stats(p_challenge_id uuid)
returns table (
  together_workouts  int,
  best_streak        int,
  favorite_activity  text,
  total_check_ins    int
)
language sql stable set search_path = ''
as $$
  with ci as (
    select x.* from public.check_ins x
    where x.challenge_id = p_challenge_id and public.is_my_couple(p_challenge_id, x.user_id)
  )
  select
    (select count(distinct ci.local_date)::int from ci where ci.trained_together),
    (select coalesce(max(s.best_streak), 0) from public.get_scoreboard(p_challenge_id) s
      where public.is_my_couple(p_challenge_id, s.user_id)),
    (select min(ci.modality_name) from ci
      where ci.kind = 'activity'
      group by lower(ci.modality_name)
      order by count(*) desc, lower(ci.modality_name)
      limit 1),
    (select count(*)::int from ci where ci.kind = 'activity');
$$;

-- 5.2 Conquistas (sem "Meta Batida" quando não há Meta Cooperativa).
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
   where c.coop_goal_pts is not null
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


-- =====================================================================
-- 6. AVISOS
-- =====================================================================
-- 6.1 Novo check-in: avisa só o parceiro(a), nunca os adversários.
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

  select p.id into v_partner
  from public.profiles p
  where p.id = private.partner_of(new.challenge_id, new.user_id)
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
    -- Entre casais não há Meta do Casal: a categoria repetida não soma nada.
    v_points := case (select mode from public.challenges where id = new.challenge_id)
                  when 'teams' then 'categoria já pontuada hoje'
                  else v_points || ' para a Meta do Casal'
                end;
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

-- 6.2 "O desafio acabou!", com o texto de cada modalidade.
create or replace function private.send_challenge_ended_notices()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_notifications jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
           'user_id', m.user_id,
           'title',   '🏁 O desafio acabou!',
           'body',    format(
                        case c.mode when 'teams' then '“%s” chegou ao fim. Veja qual casal venceu 🏆'
                                    else '“%s” chegou ao fim. Veja quem venceu e se vocês bateram a meta 🏆' end,
                        c.name),
           'url',     '/resultado/' || c.id,
           'tag',     'result-' || c.id
         )), '[]'::jsonb)
  into v_notifications
  from public.challenges c
  join public.challenge_members m on m.challenge_id = c.id
  where c.status = 'active'
    -- "ontem" no fuso do desafio = último dia
    and c.end_date = (now() at time zone c.timezone)::date - 1;

  perform private.send_push(v_notifications);
  return jsonb_array_length(v_notifications);
end;
$$;


-- =====================================================================
-- 7. PERMISSÕES
-- =====================================================================
revoke execute on function public.get_team_scoreboard(uuid) from public, anon, authenticated;
grant execute on function public.get_team_scoreboard(uuid) to authenticated;

notify pgrst, 'reload schema';
