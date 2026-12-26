-- =====================================================================
-- DuoFit — Contas de teste (só para desenvolvimento)
-- ---------------------------------------------------------------------
-- Cria quatro contas já confirmadas, sem precisar de e-mail real (duas
-- bastam para o Duelo no Casal; o Duelo entre Casais precisa das quatro):
--     lucas.teste@example.com  →  "Lucas Teste"
--     ana.teste@example.com    →  "Ana Teste"
--     bruno.teste@example.com  →  "Bruno Teste"
--     carla.teste@example.com  →  "Carla Teste"
-- (example.com é um domínio reservado para testes: nenhum e-mail é enviado.)
--
-- Como usar:
--   1. Troque a senha na linha marcada com <<< (mínimo 8 caracteres, igual ao Supabase Auth).
--   2. Cole tudo no SQL Editor do Supabase e clique em Run.
-- Pode rodar de novo quando quiser: as contas não são duplicadas, só a
-- senha é atualizada.
--
-- ⚠️ O repositório é público: não grave a senha neste arquivo.
-- Antes de publicar o app para outras pessoas, apague estas contas
-- (veja o final de resetar-dados-teste.sql).
-- =====================================================================
do $$
declare
  v_password constant text := 'TROQUE-ESTA-SENHA';   -- <<< escreva aqui a senha das contas
  v_accounts constant jsonb := '[
    {"email": "lucas.teste@example.com", "name": "Lucas Teste"},
    {"email": "ana.teste@example.com",   "name": "Ana Teste"},
    {"email": "bruno.teste@example.com", "name": "Bruno Teste"},
    {"email": "carla.teste@example.com", "name": "Carla Teste"}
  ]';
  v_account jsonb;
  v_user_id uuid;
begin
  if v_password = 'TROQUE-ESTA-SENHA' or length(v_password) < 8 then
    raise exception 'Troque a senha na linha marcada com <<< antes de rodar (mínimo 8 caracteres, igual ao Supabase Auth).';
  end if;

  for v_account in select * from jsonb_array_elements(v_accounts) loop
    select id into v_user_id from auth.users where email = v_account ->> 'email';

    if v_user_id is not null then
      -- Conta já existe: só atualiza a senha e garante que está confirmada.
      update auth.users
         set encrypted_password = extensions.crypt(v_password, extensions.gen_salt('bf')),
             email_confirmed_at = coalesce(email_confirmed_at, now()),
             updated_at = now()
       where id = v_user_id;
      raise notice 'Senha atualizada: %', v_account ->> 'email';
      continue;
    end if;

    v_user_id := gen_random_uuid();

    -- Usuário do Supabase Auth. A senha é guardada com hash bcrypt, como no
    -- cadastro normal. Os campos de token precisam ser '' (e não NULL),
    -- senão o login falha.
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', v_user_id, 'authenticated', 'authenticated',
      v_account ->> 'email', extensions.crypt(v_password, extensions.gen_salt('bf')), now(),
      '{"provider": "email", "providers": ["email"]}',
      jsonb_build_object('full_name', v_account ->> 'name'),  -- vira profiles.display_name (trigger)
      now(), now(), '', '', '', ''
    );

    -- Identidade "email" (o que liga o usuário ao login por e-mail e senha).
    insert into auth.identities (
      id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_user_id, v_user_id::text, 'email',
      jsonb_build_object('sub', v_user_id::text, 'email', v_account ->> 'email', 'email_verified', true),
      now(), now(), now()
    );

    raise notice 'Conta criada: %', v_account ->> 'email';
  end loop;
end $$;

-- Confere o resultado (devem aparecer 4 linhas com confirmado = true).
select u.email, p.display_name, u.email_confirmed_at is not null as confirmado
from auth.users u
join public.profiles p on p.id = u.id
where u.email in ('lucas.teste@example.com', 'ana.teste@example.com', 'bruno.teste@example.com', 'carla.teste@example.com')
order by u.email;
