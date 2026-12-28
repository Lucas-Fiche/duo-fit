-- =====================================================================
-- DuoFit — Conferências de segurança no banco
-- ---------------------------------------------------------------------
-- 1. Check-in: dono e foto conferidos antes das regras do desafio
-- 2. Fotos: só abrem enquanto estão em uso
-- 3. Desafio cancelado ou encerrado: sem cutucada, sem aviso, sem perfil
-- 4. Perfil: nome e origem da foto
-- 5. Notificações: só serviços de push conhecidos
-- 6. Criação do desafio: limite de atividades e código menos previsível
--
-- Compatível com a versão 1.0 do app: pode ser aplicada antes do merge.
-- =====================================================================

-- =====================================================================
-- 1. CHECK-IN
-- =====================================================================
-- Triggers do mesmo tipo rodam em ordem alfabética: "guard" vem antes de
-- "validate". A ordem importa: as regras do desafio leem dados da pessoa, então
-- primeiro é preciso saber se ela é mesmo quem está registrando.
create function private.check_ins_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Sem usuário logado (SQL do painel) ou cópia do treino junto, que o trigger
  -- de validação confere.
  if auth.uid() is null or new.source_check_in_id is not null then
    return new;
  end if;

  if new.user_id is distinct from auth.uid() then
    raise exception 'Você só pode registrar o seu próprio check-in' using errcode = 'P0001';
  end if;

  -- O app envia a foto antes de publicar: ela já precisa estar no Storage.
  if new.photo_path is not null and not exists (
    select 1 from storage.objects
    where bucket_id = 'checkin-photos' and name = new.photo_path
  ) then
    raise exception 'A foto não foi enviada. Tente de novo.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger check_ins_guard
  before insert on public.check_ins
  for each row execute function private.check_ins_guard();


-- =====================================================================
-- 2. FOTOS
-- =====================================================================
-- Quem apaga o arquivo é o app, depois de remover o check-in. Se essa segunda
-- etapa falhar, a foto que sobrou só abre para o dono.
create index check_ins_photo_path on public.check_ins (photo_path) where photo_path is not null;

drop policy checkin_photos_select on storage.objects;
create policy checkin_photos_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'checkin-photos'
    and public.is_challenge_member_text((storage.foldername(name))[1])
    and (
      (storage.foldername(name))[2] = (select auth.uid())::text
      or exists (select 1 from public.check_ins ci where ci.photo_path = objects.name)
    )
  );

-- Mesma ideia no perfil: dos outros, só a foto atual (a RLS de profiles já
-- limita a quem divide desafio comigo).
drop policy avatars_select on storage.objects;
create policy avatars_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1 from public.profiles p
        where p.id::text = (storage.foldername(objects.name))[1] and p.avatar_url = objects.name
      )
    )
  );


-- =====================================================================
-- 3. DESAFIO CANCELADO OU ENCERRADO
-- =====================================================================
-- 3.1 Perfil e foto: um desafio cancelado não liga mais as pessoas. Os que
--     terminaram continuam valendo, porque aparecem no Histórico.
create or replace function public.shares_challenge_with(p_other uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.challenge_members me
    join public.challenge_members other on other.challenge_id = me.challenge_id
    join public.challenges c on c.id = me.challenge_id
    where me.user_id = auth.uid() and other.user_id = p_other and c.status <> 'cancelled'
  );
$$;

-- Só a policy antiga dos avatares usava.
drop function public.shares_challenge_with_text(text);

-- 3.2 Cutucada: só com o desafio em andamento.
create or replace function public.nudges_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.to_user is distinct from private.partner_of(new.challenge_id, new.from_user) then
    raise exception 'Só dá para cutucar o seu parceiro de desafio' using errcode = 'P0001';
  end if;

  new.local_date := public.challenge_today(new.challenge_id);
  if not exists (
    select 1 from public.challenges c
    where c.id = new.challenge_id and c.status = 'active'
      and new.local_date between c.start_date and c.end_date
  ) then
    raise exception 'Este desafio não está em andamento' using errcode = 'P0001';
  end if;

  if not (select allow_nudges from public.profiles where id = new.to_user) then
    raise exception 'Seu parceiro desativou as cutucadas' using errcode = 'P0001';
  end if;

  new.created_at := now();
  new.seen_at    := null;
  return new;
end;
$$;

-- 3.3 Reação: continua valendo depois do fim, mas sem notificar.
create or replace function private.notify_reaction()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_author   uuid;
  v_status   public.challenge_status;
  v_today    date;
  v_end      date;
  v_date     date;
  v_activity text;
  v_name     text;
  v_when     text;
  v_challenge uuid;
begin
  select ci.user_id, c.status, (now() at time zone c.timezone)::date, c.end_date, ci.local_date, a.name, c.id
    into v_author, v_status, v_today, v_end, v_date, v_activity, v_challenge
  from public.check_ins ci
  join public.challenges c on c.id = ci.challenge_id
  left join public.activities a on a.id = ci.activity_id
  where ci.id = new.check_in_id;

  -- Ninguém é avisado da própria reação, nem em desafio cancelado ou encerrado.
  if v_author is null or v_author = new.user_id or v_status <> 'active' or v_today > v_end then
    return null;
  end if;
  if not exists (select 1 from public.profiles where id = v_author and notify_reactions) then
    return null;
  end if;

  select split_part(display_name, ' ', 1) into v_name from public.profiles where id = new.user_id;

  v_when := case v_today - v_date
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


-- =====================================================================
-- 4. PERFIL
-- =====================================================================
-- Foto: um caminho na própria pasta ou a da conta Google. Nada de outros sites.
update public.profiles set display_name = 'Participante' where btrim(display_name) = '';
update public.profiles set avatar_url = null
 where avatar_url not like id::text || '/%'
   and avatar_url !~ '^https://[a-z0-9-]+\.googleusercontent\.com/';

alter table public.profiles
  add constraint profiles_name_not_blank check (btrim(display_name) <> ''),
  add constraint profiles_avatar_origin check (
    char_length(avatar_url) <= 2048
    and (avatar_url like id::text || '/%' or avatar_url ~ '^https://[a-z0-9-]+\.googleusercontent\.com/')
  );

-- Conta nova: respeita as regras acima e nunca usa parte do e-mail como nome.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_avatar text := new.raw_user_meta_data ->> 'avatar_url';
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      'Participante'
    ), 40),
    case when char_length(v_avatar) <= 2048 and v_avatar ~ '^https://[a-z0-9-]+\.googleusercontent\.com/' then v_avatar end
  );
  return new;
end;
$$;


-- =====================================================================
-- 5. NOTIFICAÇÕES
-- =====================================================================
-- O servidor envia para o endereço registrado aqui, então ele precisa ser de um
-- serviço de push (Google, Apple, Mozilla ou Microsoft). Esta RPC é a única
-- porta de entrada da tabela. Ficam os 10 aparelhos mais recentes por pessoa.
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
  if p_endpoint !~ ('^https://('
      || '(fcm|android)\.googleapis\.com|[a-z0-9-]+\.google\.com'
      || '|([a-z0-9-]+\.)+push\.apple\.com'
      || '|([a-z0-9-]+\.)*push\.services\.mozilla\.com'
      || '|([a-z0-9-]+\.)+notify\.windows\.com'
      || ')/') then
    raise exception 'Serviço de notificações não reconhecido' using errcode = 'P0001';
  end if;

  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
  values (auth.uid(), p_endpoint, p_p256dh, p_auth, left(p_user_agent, 512))
  on conflict (endpoint) do update
    set user_id      = excluded.user_id,
        p256dh       = excluded.p256dh,
        auth         = excluded.auth,
        user_agent   = excluded.user_agent,
        last_seen_at = now();

  delete from public.push_subscriptions
   where user_id = auth.uid()
     and endpoint <> p_endpoint
     and id not in (
       select s.id from public.push_subscriptions s
       where s.user_id = auth.uid() and s.endpoint <> p_endpoint
       order by s.last_seen_at desc
       limit 9
     );
end;
$$;


-- =====================================================================
-- 6. CRIAÇÃO DO DESAFIO
-- =====================================================================
-- `position` é a ordem na lista (0, 1, 2…): limitar a posição limita a
-- quantidade. O app usa 6 categorias.
alter table public.activities
  add constraint activities_position_range check (position between 0 and 19) not valid,
  add constraint activities_icon_length check (char_length(icon) <= 40) not valid;

-- Mesmo formato de antes, com sorteio criptográfico no lugar de random().
create or replace function public.generate_invite_code()
returns text
language plpgsql volatile set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code  text;
begin
  loop
    -- Os 6 primeiros bytes de um UUID v4 são totalmente aleatórios.
    v_bytes := uuid_send(gen_random_uuid());
    v_code  := '';
    for i in 0..5 loop
      v_code := v_code || substr(alphabet, 1 + get_byte(v_bytes, i) % length(alphabet), 1);
    end loop;
    exit when not exists (select 1 from public.challenges where invite_code = v_code)
          and not exists (select 1 from public.team_invites where code = v_code);
  end loop;
  return v_code;
end;
$$;


-- =====================================================================
-- 7. PERMISSÕES
-- =====================================================================
revoke execute on function private.check_ins_guard() from public, anon, authenticated;

notify pgrst, 'reload schema';
