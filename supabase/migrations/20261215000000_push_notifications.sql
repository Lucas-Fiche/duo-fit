-- =====================================================================
-- DuoFit — Notificações push
-- =====================================================================
-- Como funciona:
--   1. O navegador de cada aparelho gera uma "inscrição" (endpoint + chaves)
--      e o app salva em push_subscriptions (RPC register_push_subscription).
--   2. Quando algo acontece (check-in, cutucada) um trigger monta a
--      notificação AQUI no banco (quem recebe, título, texto, link) e chama
--      a Edge Function send-push via pg_net.
--   3. O lembrete de pesagem roda 1x por dia pelo pg_cron.
--   4. A Edge Function só cifra e envia (Web Push/VAPID) e apaga os
--      aparelhos que o navegador invalidou.
--
-- Configuração única (NÃO fica no repositório; veja o README):
--   select vault.create_secret('<url da função>', 'push_function_url');
--   select vault.create_secret('<segredo>',       'push_webhook_secret');
-- Sem esses dois segredos o app funciona normalmente, só não envia push.
--
-- Pode ser executada de novo sem problema (se parou no meio por algum
-- erro, basta corrigir e rodar o arquivo inteiro outra vez).
-- =====================================================================

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

-- Funções internas ficam no schema "private", que a API (Data API) não expõe.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 1. Aparelhos inscritos
-- ---------------------------------------------------------------------
create table if not exists public.push_subscriptions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  endpoint      text not null unique check (endpoint like 'https://%' and length(endpoint) <= 2048),
  p256dh        text not null check (length(p256dh) <= 512),
  auth          text not null check (length(auth) <= 512),
  user_agent    text check (length(user_agent) <= 512),
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

-- Cada um só enxerga os próprios aparelhos. Gravar e apagar é só pelas RPCs.
drop policy if exists push_subscriptions_select on public.push_subscriptions;
create policy push_subscriptions_select on public.push_subscriptions
  for select to authenticated using (user_id = auth.uid());


-- ---------------------------------------------------------------------
-- 2. RPCs usadas pelo app
-- ---------------------------------------------------------------------

-- Salva (ou atualiza) a inscrição deste aparelho para o usuário logado.
-- Se o mesmo navegador estava inscrito com outra conta (celular
-- compartilhado, troca de conta), passa a ser da conta atual.
create or replace function public.register_push_subscription(
  p_endpoint   text,
  p_p256dh     text,
  p_auth       text,
  p_user_agent text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Faça login para ativar as notificações' using errcode = '42501';
  end if;

  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
  values (auth.uid(), p_endpoint, p_p256dh, p_auth, left(p_user_agent, 512))
  on conflict (endpoint) do update
    set user_id      = excluded.user_id,
        p256dh       = excluded.p256dh,
        auth         = excluded.auth,
        user_agent   = excluded.user_agent,
        last_seen_at = now();
end;
$$;

-- Desativa as notificações deste aparelho (ou ao sair da conta).
create or replace function public.unregister_push_subscription(p_endpoint text)
returns void
language sql security definer set search_path = ''
as $$
  delete from public.push_subscriptions
  where endpoint = p_endpoint and user_id = auth.uid();
$$;


-- ---------------------------------------------------------------------
-- 3. Envio: chama a Edge Function com a lista de notificações prontas
-- ---------------------------------------------------------------------
-- p_notifications: [{ "user_id", "title", "body", "url", "tag" }, ...]
create or replace function private.send_push(p_notifications jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_url    text;
  v_secret text;
begin
  if p_notifications is null or jsonb_array_length(p_notifications) = 0 then
    return;
  end if;

  select decrypted_secret into v_url    from vault.decrypted_secrets where name = 'push_function_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'push_webhook_secret';
  if v_url is null or v_secret is null then
    return; -- push ainda não configurado: segue a vida sem notificar
  end if;

  -- O pg_net é assíncrono: a requisição só sai depois que a transação
  -- confirmar (se o check-in falhar, nenhuma notificação é enviada).
  perform net.http_post(
    url                  := v_url,
    body                 := jsonb_build_object('notifications', p_notifications),
    headers              := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', v_secret),
    timeout_milliseconds := 10000
  );
exception when others then
  -- Notificação é "extra": um erro aqui nunca pode impedir um check-in.
  raise warning 'DuoFit push não enviado: %', sqlerrm;
end;
$$;

-- "2" / "0,5" + "pts"/"pt", igual ao formatPoints do front.
create or replace function private.format_points(p_points numeric)
returns text
language sql immutable set search_path = ''
as $$
  select '+' || replace(trim_scale(p_points)::text, '.', ',') || case when p_points >= 2 then ' pts' else ' pt' end;
$$;


-- ---------------------------------------------------------------------
-- 4. Gatilhos
-- ---------------------------------------------------------------------

-- 4.1 Novo check-in de atividade → avisa o parceiro (se ele quiser).
--     Day Off não notifica.
create or replace function private.notify_partner_check_in()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_partner  uuid;
  v_name     text;
  v_activity text;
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
  select name into v_activity from public.activities where id = new.activity_id;

  perform private.send_push(jsonb_build_array(jsonb_build_object(
    'user_id', v_partner,
    'title',   format('💪 %s fez check-in!', v_name),
    'body',    format('%s • %s. Toque para reagir 👏', v_activity, private.format_points(new.points)),
    'url',     '/diario?filtro=parceiro',
    'tag',     'checkin-' || new.id
  )));
  return null;
end;
$$;

drop trigger if exists check_ins_notify_partner on public.check_ins;
create trigger check_ins_notify_partner
  after insert on public.check_ins
  for each row execute function private.notify_partner_check_in();

-- 4.2 Cutucada → avisa quem foi cutucado (o "permitir cutucadas" já é
--     verificado antes do insert, em nudges_before_insert).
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
    'url',     '/',
    'tag',     'nudge-' || new.local_date
  )));
  return null;
end;
$$;

drop trigger if exists nudges_notify on public.nudges;
create trigger nudges_notify
  after insert on public.nudges
  for each row execute function private.notify_nudge();


-- ---------------------------------------------------------------------
-- 5. Lembrete semanal de pesagem (pg_cron, 1x por dia)
-- ---------------------------------------------------------------------
-- Dispara no 1º dia de cada semana do desafio (S1 começa no dia do
-- início), para quem tem o lembrete ligado e ainda não registrou o peso
-- daquela semana. Devolve quantos lembretes foram montados.
create or replace function private.send_weight_reminders()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_notifications jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
           'user_id', m.user_id,
           'title',   '⚖️ Pesagem semanal',
           'body',    format('Semana %s liberada! Registre seu peso no Diário.', t.week),
           'url',     '/diario?aba=evolucao',
           'tag',     format('weight-%s-%s', c.id, t.week)
         )), '[]'::jsonb)
  into v_notifications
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
    );

  perform private.send_push(v_notifications);
  return jsonb_array_length(v_notifications);
end;
$$;

-- Todos os dias às 12:00 UTC = 9h em Brasília.
-- (cron.schedule com o mesmo nome substitui o agendamento anterior.)
select cron.schedule(
  'duofit-weight-reminder',
  '0 12 * * *',
  $$ select private.send_weight_reminders(); $$
);


-- ---------------------------------------------------------------------
-- 6. Notificação de teste (botão no Perfil)
-- ---------------------------------------------------------------------
create or replace function public.send_test_push()
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Faça login para testar as notificações' using errcode = '42501';
  end if;

  perform private.send_push(jsonb_build_array(jsonb_build_object(
    'user_id', auth.uid(),
    'title',   '🔔 Notificações ativadas!',
    'body',    'Tudo certo: você vai receber os avisos do DuoFit neste aparelho.',
    'url',     '/perfil',
    'tag',     'test'
  )));
end;
$$;


-- ---------------------------------------------------------------------
-- 7. Permissões
-- ---------------------------------------------------------------------
-- Funções novas nascem executáveis por PUBLIC no Postgres: fechamos tudo
-- e liberamos só o que o app usa.
revoke all on public.push_subscriptions from anon, authenticated;
grant select on public.push_subscriptions to authenticated;
grant all on public.push_subscriptions to service_role;

revoke execute on function
  public.register_push_subscription(text, text, text, text),
  public.unregister_push_subscription(text),
  public.send_test_push(),
  private.send_push(jsonb),
  private.format_points(numeric),
  private.notify_partner_check_in(),
  private.notify_nudge(),
  private.send_weight_reminders()
from public, anon, authenticated;

grant execute on function
  public.register_push_subscription(text, text, text, text),
  public.unregister_push_subscription(text),
  public.send_test_push()
to authenticated;

-- Avisa a API (PostgREST) para recarregar a lista de tabelas e funções,
-- senão o app pode receber "Could not find the function ... in the schema cache".
notify pgrst, 'reload schema';
