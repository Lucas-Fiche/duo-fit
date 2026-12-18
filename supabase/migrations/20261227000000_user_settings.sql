-- =====================================================================
-- Onboarding (tutorial de primeiro acesso)
--
-- Por que uma tabela nova e não uma coluna em profiles: a policy de
-- profiles deixa o PARCEIRO ler a linha inteira (o app busca
-- profile:profiles(*) junto com o desafio), e o Postgres não consegue
-- esconder uma coluna só para algumas linhas. Aqui cada pessoa lê e grava
-- apenas a própria linha.
--
-- Sem linha = tutorial ainda não visto (o app trata como false).
-- =====================================================================

create table if not exists public.user_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  onboarding_completed boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

drop policy if exists user_settings_select on public.user_settings;
create policy user_settings_select on public.user_settings
  for select to authenticated using (user_id = auth.uid());

drop policy if exists user_settings_insert on public.user_settings;
create policy user_settings_insert on public.user_settings
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists user_settings_update on public.user_settings;
create policy user_settings_update on public.user_settings
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Mesmo padrão do resto do schema: nada para anon; o usuário logado lê,
-- cria a própria linha e altera só estas colunas.
revoke all on public.user_settings from anon, authenticated;
grant select on public.user_settings to authenticated;
grant insert (user_id, onboarding_completed, updated_at) on public.user_settings to authenticated;
grant update (onboarding_completed, updated_at) on public.user_settings to authenticated;
grant all on public.user_settings to service_role;

-- Contas que já existiam antes do tutorial: o casal já conhece o app, então
-- entram como "tutorial visto" (dá para rever em Perfil → Ver tutorial).
-- Contas novas começam sem linha e veem o tutorial no primeiro acesso.
insert into public.user_settings (user_id, onboarding_completed)
select id, true from public.profiles
on conflict (user_id) do nothing;
