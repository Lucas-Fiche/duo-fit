-- =====================================================================
-- DuoFit — Endurecimento de segurança (auditoria de QA)
-- ---------------------------------------------------------------------
-- 1. Convite: um 3º usuário nunca entra (trava por linha + limite de 2
--    membros num trigger) e desafio vencido não aceita mais ninguém.
-- 2. get_invite_status: diz se o convite está aberto, completo, cancelado
--    ou encerrado. Liberado também para quem não está logado (tela de
--    login aberta por um link de convite), sem expor nenhum dado pessoal.
-- 3. CHECKs: pontos da atividade de 0,5 a 100 (passo de 0,5) e bônus de
--    Treino Junto até 100. Meta > 0, duração 7–365 e legenda ≤ 280 já
--    existiam desde o init.
-- 4. RLS: reações conferem a participação no desafio de forma explícita.
-- 5. Storage: limites de tamanho e tipos de imagem garantidos nos buckets
--    e extensão do arquivo conferida na policy de upload.
--
-- Pode rodar mais de uma vez (idempotente).
-- =====================================================================


-- =====================================================================
-- 1. ENTRAR NO DESAFIO
-- =====================================================================

-- Código digitado → só letras e números, em maiúsculas ("#abc 123" → "ABC123").
create or replace function public.normalize_invite_code(p_code text)
returns text
language sql immutable set search_path = ''
as $$
  select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
$$;

create or replace function public.join_challenge(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_ch      public.challenges;
  v_members int;
begin
  if v_uid is null then
    raise exception 'Não autenticado' using errcode = '28000';
  end if;

  -- FOR UPDATE: se duas pessoas usarem o código ao mesmo tempo, a segunda
  -- espera a primeira terminar e já encontra o desafio completo.
  select * into v_ch from public.challenges
  where invite_code = public.normalize_invite_code(p_code)
  for update;

  if not found then
    raise exception 'Código de convite inválido' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.challenge_members
             where challenge_id = v_ch.id and user_id = v_uid) then
    return v_ch.id;  -- já é membro (ex.: abriu o link de novo)
  end if;
  if v_ch.status = 'cancelled' then
    raise exception 'Este desafio foi cancelado' using errcode = 'P0001';
  end if;

  select count(*) into v_members from public.challenge_members where challenge_id = v_ch.id;
  if v_ch.status <> 'waiting' or v_members >= 2 then
    raise exception 'Este convite já foi utilizado: o desafio já está completo' using errcode = 'P0001';
  end if;
  if (now() at time zone v_ch.timezone)::date > v_ch.end_date then
    raise exception 'Este desafio já terminou' using errcode = 'P0001';
  end if;
  if public.has_ongoing_challenge(v_uid) then
    raise exception 'Você já participa de um desafio em andamento' using errcode = 'P0001';
  end if;

  insert into public.challenge_members (challenge_id, user_id, color)
  values (v_ch.id, v_uid, 'teal');

  update public.challenges set status = 'active' where id = v_ch.id;
  return v_ch.id;
end;
$$;

-- Segunda barreira: nenhuma inserção (nem por uma RPC futura) passa de 2
-- membros. A trava na linha do desafio impede duas entradas simultâneas.
create or replace function private.challenge_members_limit()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.challenges where id = new.challenge_id for update;
  if (select count(*) from public.challenge_members where challenge_id = new.challenge_id) >= 2 then
    raise exception 'Este convite já foi utilizado: o desafio já está completo' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists challenge_members_limit on public.challenge_members;
create trigger challenge_members_limit
  before insert on public.challenge_members
  for each row execute function private.challenge_members_limit();


-- =====================================================================
-- 2. SITUAÇÃO DO CONVITE
-- =====================================================================

-- 'open' | 'full' | 'cancelled' | 'ended' | 'invalid'
create or replace function public.get_invite_status(p_code text)
returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select case
             when c.status = 'cancelled' then 'cancelled'
             when (now() at time zone c.timezone)::date > c.end_date then 'ended'
             when c.status <> 'waiting'
               or (select count(*) from public.challenge_members m where m.challenge_id = c.id) >= 2
               then 'full'
             else 'open'
           end
    from public.challenges c
    where c.invite_code = public.normalize_invite_code(p_code)
  ), 'invalid');
$$;

-- Prévia (só para logados): "aberto" segue a mesma regra do status acima.
create or replace function public.get_invite_preview(p_code text)
returns table (
  challenge_name text,
  creator_name   text,
  start_date     date,
  duration_days  int,
  is_open        boolean
)
language sql stable security definer set search_path = ''
as $$
  select c.name, p.display_name, c.start_date, c.duration_days,
         public.get_invite_status(c.invite_code) = 'open'
  from public.challenges c
  join public.profiles p on p.id = c.created_by
  where c.invite_code = public.normalize_invite_code(p_code);
$$;


-- =====================================================================
-- 3. CHECKS
-- =====================================================================
-- NOT VALID vale para tudo que for gravado daqui em diante; em seguida
-- tentamos validar as linhas antigas (se alguma estiver fora, só avisa).

alter table public.activities drop constraint if exists activities_points_range;
alter table public.activities add constraint activities_points_range
  check (points between 0.5 and 100 and points * 2 = trunc(points * 2)) not valid;

alter table public.challenges drop constraint if exists challenges_together_bonus_range;
alter table public.challenges add constraint challenges_together_bonus_range
  check (together_bonus_pts <= 100) not valid;

do $$
begin
  alter table public.activities validate constraint activities_points_range;
exception when check_violation then
  raise notice 'Há atividades antigas fora de 0,5–100 pts: a regra vale só para as novas.';
end $$;

do $$
begin
  alter table public.challenges validate constraint challenges_together_bonus_range;
exception when check_violation then
  raise notice 'Há desafios antigos com bônus acima de 100: a regra vale só para os novos.';
end $$;


-- =====================================================================
-- 4. RLS — REAÇÕES
-- =====================================================================
-- Antes a participação era conferida "por tabela" (pela RLS de check_ins
-- dentro da subconsulta). Agora fica explícita, sem depender disso.
drop policy if exists reactions_select on public.reactions;
create policy reactions_select on public.reactions
  for select to authenticated
  using (exists (select 1 from public.check_ins ci
                 where ci.id = check_in_id and public.is_challenge_member(ci.challenge_id)));

drop policy if exists reactions_insert on public.reactions;
create policy reactions_insert on public.reactions
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.check_ins ci
                where ci.id = check_in_id
                  and ci.user_id <> auth.uid()
                  and public.is_challenge_member(ci.challenge_id))
  );


-- =====================================================================
-- 5. STORAGE
-- =====================================================================
-- As fotos chegam comprimidas (~250 KB no check-in, ~150 KB no avatar);
-- os limites deixam folga e barram arquivos enviados fora do app.
update storage.buckets
   set file_size_limit = 3145728,  -- 3 MB
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id = 'checkin-photos';

update storage.buckets
   set file_size_limit = 1048576,  -- 1 MB
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id = 'avatars';

drop policy if exists checkin_photos_insert on storage.objects;
create policy checkin_photos_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'checkin-photos'
              and public.is_challenge_member_text((storage.foldername(name))[1])
              and (storage.foldername(name))[2] = auth.uid()::text
              and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp'));


-- =====================================================================
-- 6. PERMISSÕES
-- =====================================================================
revoke execute on function
  public.normalize_invite_code(text),
  public.get_invite_status(text),
  private.challenge_members_limit()
from public, anon, authenticated;

grant execute on function public.get_invite_status(text) to anon, authenticated;

notify pgrst, 'reload schema';
