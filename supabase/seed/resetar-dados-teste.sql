-- =====================================================================
-- DuoFit — Recomeçar do zero com as contas de teste
-- ---------------------------------------------------------------------
-- Apaga os desafios de que as contas de teste participam. Em cascata vão
-- junto: membros, recompensas, catálogo, check-ins, reações, pesos e
-- cutucadas. As contas continuam existindo: é só entrar de novo e criar
-- outro desafio.
--
-- As fotos ficam no Storage (o Supabase não deixa apagá-las por SQL).
-- Para limpar: painel → Storage → checkin-photos → apagar as pastas.
-- =====================================================================
delete from public.challenges c
where exists (
  select 1
  from public.challenge_members m
  join auth.users u on u.id = m.user_id
  where m.challenge_id = c.id
    and u.email in ('lucas.teste@example.com', 'ana.teste@example.com', 'bruno.teste@example.com', 'carla.teste@example.com')
);

-- Também apaga desafios criados por elas que ficaram sem membros (por segurança).
delete from public.challenges c
using auth.users u
where u.id = c.created_by
  and u.email in ('lucas.teste@example.com', 'ana.teste@example.com', 'bruno.teste@example.com', 'carla.teste@example.com');


-- ---------------------------------------------------------------------
-- Apagar as CONTAS de teste (antes de publicar o app): tire os "--" das
-- linhas abaixo e rode. Perfis e dados vão junto em cascata.
-- ---------------------------------------------------------------------
-- delete from auth.users
-- where email in ('lucas.teste@example.com', 'ana.teste@example.com', 'bruno.teste@example.com', 'carla.teste@example.com');
