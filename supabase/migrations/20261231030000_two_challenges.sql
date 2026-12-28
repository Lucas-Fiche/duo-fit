-- =====================================================================
-- DuoFit — Dois desafios ao mesmo tempo
-- =====================================================================
-- Cada pessoa pode ter até 1 desafio de cada modalidade em andamento: um
-- Duelo no Casal e um Duelo entre Casais. Esta migration:
--   1. troca o limite de "1 desafio" por "1 de cada tipo";
--   2. publica um check-in (ou Day Off) nos dois, tudo ou nada;
--   3. remove o check-in dos dois;
--   4. leva o peso da semana para os dois;
--   5. faz cada notificação abrir o desafio certo, sem aviso em dobro.
-- Nada muda para quem está em um desafio só.
-- =====================================================================


-- =====================================================================
-- 1. ATÉ UM DESAFIO DE CADA TIPO
-- =====================================================================
-- Trava a fila da pessoa (dois envios ao mesmo tempo não criam nem entram
-- em dois desafios iguais) e recusa se ela já tem um desafio deste tipo.
create function private.assert_can_start(p_user uuid, p_mode text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('challenge:' || p_user::text));
  if exists (
    select 1
    from public.challenge_members m
    join public.challenges c on c.id = m.challenge_id
    where m.user_id = p_user
      and c.mode = p_mode
      and c.status in ('waiting', 'active')
      and c.end_date >= (now() at time zone c.timezone)::date
  ) then
    raise exception 'Você já participa de um % em andamento',
      case p_mode when 'teams' then 'Duelo entre Casais' else 'Duelo no Casal' end
      using errcode = 'P0001';
  end if;
end;
$$;

-- Iguais às da 20261231000000, só com a checagem acima.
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
  perform private.assert_can_start(v_uid, p_mode);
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
  perform private.assert_can_start(v_uid, challenge.mode);
end;
$$;

-- A versão sem modalidade não é mais usada.
drop function public.has_ongoing_challenge(uuid);


-- =====================================================================
-- 2. CHECK-IN NOS DOIS DESAFIOS
-- =====================================================================
-- O par de um check-in publicado nos dois. Fica em check_in_details, que só o
-- casal lê: os adversários não ficam sabendo do outro desafio. Sem chave
-- estrangeira de propósito: uma segunda ligação com check_ins deixaria
-- ambígua a consulta "check_ins com detalhes" da API.
alter table public.check_in_details
  add column twin_check_in_id uuid,
  add column twin_challenge_id uuid;
create unique index check_in_details_twin on public.check_in_details (twin_check_in_id)
  where twin_check_in_id is not null;

-- Um dos dois foi removido: o outro volta a ser um check-in comum.
create function private.forget_twin_check_in()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.check_in_details
     set twin_check_in_id = null, twin_challenge_id = null
   where twin_check_in_id = old.check_in_id;
  return null;
end;
$$;
create trigger check_in_details_forget_twin
  after delete on public.check_in_details
  for each row when (old.twin_check_in_id is not null)
  execute function private.forget_twin_check_in();

-- Publica o mesmo check-in (atividade ou Day Off) em dois desafios. Cada um
-- passa pelas validações do próprio desafio (trigger check_ins_before_insert):
-- se um for recusado, nenhum é gravado. p_main é o desafio que a pessoa está
-- vendo; cada item leva challenge_id, kind, activity_id e photo_path próprios.
-- Devolve as duas linhas.
create function public.publish_check_in_twice(p_main jsonb, p_twin jsonb)
returns setof public.check_ins
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_main_ch   uuid := (p_main ->> 'challenge_id')::uuid;
  v_twin_ch   uuid := (p_twin ->> 'challenge_id')::uuid;
  v_partner   uuid;
  v_same_pair boolean;
  v_item      jsonb;
  v_row       public.check_ins;
  v_ids       uuid[] := '{}';
  v_chs       uuid[] := '{}';
begin
  if v_uid is null then
    raise exception 'Não autenticado' using errcode = '28000';
  end if;
  if v_main_ch is null or v_twin_ch is null or v_main_ch = v_twin_ch then
    raise exception 'Escolha dois desafios diferentes' using errcode = 'P0001';
  end if;

  v_partner   := private.partner_of(v_main_ch, v_uid);
  v_same_pair := v_partner is not null and v_partner = private.partner_of(v_twin_ch, v_uid);
  -- O par é o mesmo: um aviso só, o do desafio principal.
  if v_same_pair then
    perform set_config('duofit.quiet_challenge', v_twin_ch::text, true);
  end if;

  -- Sempre na mesma ordem: se os dois do casal publicarem ao mesmo tempo, cada
  -- um vendo um desafio, um espera o outro em vez de travarem um ao outro.
  for v_item in
    select x from unnest(array[p_main, p_twin]) as x order by x ->> 'challenge_id'
  loop
    begin
      insert into public.check_ins (
        challenge_id, user_id, kind, activity_id, modality_name, effort,
        trained_together, photo_path, caption, water_ml, day_off_reason
      ) values (
        (v_item ->> 'challenge_id')::uuid, v_uid,
        (v_item ->> 'kind')::public.checkin_kind,
        (v_item ->> 'activity_id')::uuid,
        v_item ->> 'modality_name',
        (v_item ->> 'effort')::smallint,
        -- Treino em Casal só vale no outro desafio se o par for o mesmo.
        coalesce((v_item ->> 'trained_together')::boolean, false)
          and (v_same_pair or (v_item ->> 'challenge_id')::uuid = v_main_ch),
        v_item ->> 'photo_path',
        v_item ->> 'caption',
        (v_item ->> 'water_ml')::int,
        v_item ->> 'day_off_reason'
      )
      returning * into v_row;
    exception when raise_exception then
      -- Diz em qual dos dois desafios está o problema.
      raise exception 'Em “%”: %',
        coalesce((
          select c.name from public.challenges c
          join public.challenge_members m on m.challenge_id = c.id and m.user_id = v_uid
          where c.id = (v_item ->> 'challenge_id')::uuid
        ), 'outro desafio'), sqlerrm
        using errcode = 'P0001';
    end;
    v_ids := v_ids || v_row.id;
    v_chs := v_chs || v_row.challenge_id;
    return next v_row;
  end loop;
  perform set_config('duofit.quiet_challenge', '', true);

  insert into public.check_in_details (check_in_id, twin_check_in_id, twin_challenge_id)
  values (v_ids[1], v_ids[2], v_chs[2]), (v_ids[2], v_ids[1], v_chs[1])
  on conflict (check_in_id) do update
    set twin_check_in_id = excluded.twin_check_in_id, twin_challenge_id = excluded.twin_challenge_id;
end;
$$;


-- =====================================================================
-- 3. REMOVER DOS DOIS
-- =====================================================================
-- Remove o check-in e o par dele no outro desafio, com as mesmas regras de
-- delete_check_in (só os meus, só com o desafio em andamento). Se um dos dois
-- não puder sair, nenhum sai. Devolve as fotos para o app apagar.
create function public.delete_check_in_twice(p_check_in_id uuid)
returns text[]
language plpgsql security definer set search_path = ''
as $$
declare
  v_twin  uuid;
  v_paths text[];
begin
  -- Lê o par antes: ao remover o primeiro, a ligação é desfeita.
  select twin_check_in_id into v_twin from public.check_in_details where check_in_id = p_check_in_id;
  v_paths := array[public.delete_check_in(p_check_in_id)];
  if v_twin is not null then
    v_paths := v_paths || public.delete_check_in(v_twin);
  end if;
  return array_remove(v_paths, null);
end;
$$;


-- =====================================================================
-- 4. PESO DA SEMANA NOS DOIS
-- =====================================================================
-- Registrou ou corrigiu o peso num desafio: o outro em andamento (com
-- pesagem semanal) recebe o mesmo valor na semana atual dele. Continua
-- privado: a linha é da própria pessoa e a RLS só a mostra para ela.
create function private.share_weight_log()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.weight_logs (challenge_id, user_id, week_number, weight_kg)
  select c.id, new.user_id, 1, new.weight_kg  -- a semana é calculada pelo trigger
  from public.challenge_members m
  join public.challenges c on c.id = m.challenge_id
  where m.user_id = new.user_id
    and c.id <> new.challenge_id
    and c.status = 'active'
    and c.weekly_weight_enabled
    and c.end_date >= (now() at time zone c.timezone)::date
  on conflict (challenge_id, user_id, week_number) do update set weight_kg = excluded.weight_kg;
  return null;
end;
$$;
-- pg_trigger_depth: a cópia não gera outra cópia.
create trigger weight_logs_share
  after insert or update on public.weight_logs
  for each row when (pg_trigger_depth() = 0)
  execute function private.share_weight_log();


-- =====================================================================
-- 5. AVISOS: CADA UM ABRE O DESAFIO CERTO
-- =====================================================================
-- "/diario?filtro=meus" → "/diario?filtro=meus&desafio=<id>". O app troca
-- para o desafio e tira o parâmetro do endereço.
create function private.challenge_url(p_path text, p_challenge_id uuid)
returns text
language sql immutable set search_path = ''
as $$
  select p_path || case when position('?' in p_path) > 0 then '&' else '?' end || 'desafio=' || p_challenge_id;
$$;

-- 5.1 Novo check-in.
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

  -- Publicado nos dois desafios com o mesmo par: o aviso do principal basta.
  if new.challenge_id::text = current_setting('duofit.quiet_challenge', true) then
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
      'url',     private.challenge_url('/diario?filtro=juntos', new.challenge_id),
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
    'url',     private.challenge_url('/diario?filtro=parceiro', new.challenge_id),
    'tag',     'checkin-' || new.id
  )));
  return null;
end;
$$;

-- 5.2 Cutucada.
create or replace function private.notify_nudge()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_name text;
begin
  select split_part(display_name, ' ', 1) into v_name from public.profiles where id = new.from_user;

  perform private.send_push(jsonb_build_array(jsonb_build_object(
    'user_id', new.to_user,
    'title',   format('👉 %s te cutucou!', v_name),
    'body',    'Bora treinar hoje? Ainda dá tempo! 💪',
    'url',     private.challenge_url('/', new.challenge_id),
    'tag',     'nudge-' || new.local_date
  )));
  return null;
end;
$$;

-- 5.3 Reação.
create or replace function private.notify_reaction()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_author   uuid;
  v_status   public.challenge_status;
  v_tz       text;
  v_date     date;
  v_activity text;
  v_name     text;
  v_when     text;
  v_challenge uuid;
begin
  select ci.user_id, c.status, c.timezone, ci.local_date, a.name, c.id
    into v_author, v_status, v_tz, v_date, v_activity, v_challenge
  from public.check_ins ci
  join public.challenges c on c.id = ci.challenge_id
  left join public.activities a on a.id = ci.activity_id
  where ci.id = new.check_in_id;

  -- Ninguém é avisado da própria reação, nem em desafio cancelado.
  if v_author is null or v_author = new.user_id or v_status <> 'active' then
    return null;
  end if;
  if not exists (select 1 from public.profiles where id = v_author and notify_reactions) then
    return null;
  end if;

  select split_part(display_name, ' ', 1) into v_name from public.profiles where id = new.user_id;

  v_when := case (now() at time zone v_tz)::date - v_date
              when 0 then 'de hoje'
              when 1 then 'de ontem'
              else 'de ' || to_char(v_date, 'DD/MM')
            end;

  perform private.send_push(jsonb_build_array(jsonb_build_object(
    'user_id', v_author,
    'title',   format('%s %s reagiu ao seu treino!', new.emoji, v_name),
    'body',    format('%s %s. Toque para ver no Diário.', coalesce(v_activity, 'Check-in'), v_when),
    'url',     private.challenge_url('/diario?filtro=meus', v_challenge),
    -- Mesma tag por check-in: várias reações seguidas viram uma só no celular.
    'tag',     'reaction-' || new.check_in_id
  )));
  return null;
end;
$$;

-- 5.4 Pedido de cancelamento do Duelo entre Casais.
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
    v_url   := private.challenge_url('/regras', p_challenge_id);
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

-- 5.5 Lembrete de pesagem.
create or replace function private.send_weight_reminders()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_notifications jsonb;
begin
  select coalesce(jsonb_agg(r.notification), '[]'::jsonb)
  into v_notifications
  from (
    -- Os dois desafios viram a semana no mesmo dia: um lembrete só.
    select distinct on (m.user_id) jsonb_build_object(
             'user_id', m.user_id,
             'title',   '⚖️ Pesagem semanal',
             'body',    format('Semana %s liberada! Registre seu peso no Diário.', t.week),
             'url',     private.challenge_url('/diario?aba=evolucao', c.id),
             'tag',     format('weight-%s-%s', c.id, t.week)
           ) as notification
    from public.challenges c
    cross join lateral (
      select (now() at time zone c.timezone)::date as today
    ) d
    cross join lateral (
      select (d.today - c.start_date) / 7 + 1 as week
    ) t
    join public.challenge_members m on m.challenge_id = c.id
    join public.profiles p on p.id = m.user_id
    where c.status = 'active'
      and c.weekly_weight_enabled
      and d.today between c.start_date and c.end_date
      and (d.today - c.start_date) % 7 = 0
      and p.weekly_weight_reminder
      and not exists (
        select 1 from public.weight_logs w
        where w.challenge_id = c.id and w.user_id = m.user_id and w.week_number = t.week
      )
      -- Em dois desafios, a semana de cada um vira num dia diferente: quem se
      -- pesou há menos de 7 dias (vale nos dois) não é lembrado de novo.
      and not (
        exists (
          select 1 from public.weight_logs w
          where w.challenge_id = c.id and w.user_id = m.user_id
            and (w.created_at at time zone c.timezone)::date > d.today - 7
        )
        and exists (
          select 1 from public.challenge_members m2
          join public.challenges c2 on c2.id = m2.challenge_id
          where m2.user_id = m.user_id and c2.id <> c.id
            and c2.status = 'active' and c2.weekly_weight_enabled
            and d.today between c2.start_date and c2.end_date
        )
      )
    order by m.user_id, c.created_at
  ) r;

  perform private.send_push(v_notifications);
  return jsonb_array_length(v_notifications);
end;
$$;


-- =====================================================================
-- 6. PERMISSÕES
-- =====================================================================
revoke execute on function
  private.assert_can_start(uuid, text),
  private.forget_twin_check_in(),
  private.share_weight_log(),
  private.challenge_url(text, uuid),
  public.publish_check_in_twice(jsonb, jsonb),
  public.delete_check_in_twice(uuid)
from public, anon, authenticated;

grant execute on function
  public.publish_check_in_twice(jsonb, jsonb),
  public.delete_check_in_twice(uuid)
to authenticated;

notify pgrst, 'reload schema';
