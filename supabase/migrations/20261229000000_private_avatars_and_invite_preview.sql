-- =====================================================================
-- DuoFit — Avatares privados + prévia de convite só para convite aberto
-- =====================================================================
-- 1. AVATARES: o bucket "avatars" deixa de ser público. A foto de perfil
--    passa a ser vista só pela própria pessoa e por quem divide um desafio
--    com ela, por link temporário (createSignedUrl), como as fotos de
--    check-in. profiles.avatar_url guarda o CAMINHO no bucket
--    ({user_id}/avatar-{data}.jpg); fotos da conta Google continuam com a
--    URL de fora.
--
-- 2. PRÉVIA DE CONVITE: get_invite_preview só devolve os detalhes enquanto
--    o convite está aberto. Desafio completo, cancelado ou encerrado não
--    mostra mais nome, meta nem prêmios (a tela usa get_invite_status para
--    explicar o motivo).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1.1 Bucket privado
-- ---------------------------------------------------------------------
update storage.buckets set public = false where id = 'avatars';

-- ---------------------------------------------------------------------
-- 1.2 Leitura: a própria pasta ou a de quem divide desafio comigo.
--     A pasta é comparada como texto (nada de cast para uuid, que daria
--     erro com um nome de pasta inválido).
-- ---------------------------------------------------------------------
create or replace function public.shares_challenge_with_text(p_other text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.challenge_members me
    join public.challenge_members other on other.challenge_id = me.challenge_id
    where me.user_id = auth.uid() and other.user_id::text = p_other
  );
$$;

revoke execute on function public.shares_challenge_with_text(text) from public, anon;
grant execute on function public.shares_challenge_with_text(text) to authenticated;

drop policy if exists avatars_select_own on storage.objects;
drop policy if exists avatars_select on storage.objects;
create policy avatars_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.shares_challenge_with_text((storage.foldername(name))[1])
    )
  );

-- ---------------------------------------------------------------------
-- 1.3 URLs públicas antigas viram caminho no bucket.
--     ".../storage/v1/object/public/avatars/{caminho}" -> "{caminho}"
-- ---------------------------------------------------------------------
update public.profiles
   set avatar_url = split_part(
         substring(avatar_url from '/storage/v1/object/public/avatars/(.*)$'),
         '?', 1)
 where avatar_url like '%/storage/v1/object/public/avatars/%';

-- ---------------------------------------------------------------------
-- 2. Prévia do convite: só com o convite aberto
-- ---------------------------------------------------------------------
create or replace function public.get_invite_preview(p_code text)
returns table (
  challenge_name    text,
  creator_name      text,
  start_date        date,
  duration_days     int,
  coop_goal_pts     numeric,
  x1_reward_emoji   text,
  x1_reward_title   text,
  coop_reward_emoji text,
  coop_reward_title text,
  is_open           boolean
)
language sql stable security definer set search_path = ''
as $$
  select c.name,
         split_part(btrim(p.display_name), ' ', 1),
         c.start_date,
         c.duration_days,
         c.coop_goal_pts,
         x1.emoji, x1.title,
         coop.emoji, coop.title,
         true
  from public.challenges c
  join public.profiles p on p.id = c.created_by
  left join public.challenge_rewards x1 on x1.challenge_id = c.id and x1.kind = 'x1'
  left join public.challenge_rewards coop on coop.challenge_id = c.id and coop.kind = 'coop'
  where c.invite_code = public.normalize_invite_code(p_code)
    and public.get_invite_status(c.invite_code) = 'open';
$$;

revoke execute on function public.get_invite_preview(text) from public, anon, authenticated;
grant execute on function public.get_invite_preview(text) to authenticated;

notify pgrst, 'reload schema';
