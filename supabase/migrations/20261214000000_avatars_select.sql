-- =====================================================================
-- DuoFit — Avatares: permitir apagar a foto antiga
-- =====================================================================
-- O bucket "avatars" é público, então qualquer pessoa já vê as fotos
-- pela URL pública. Esta policy de SELECT só é necessária porque a API
-- do Storage exige permissão de leitura para APAGAR um arquivo. Com ela,
-- ao trocar a foto de perfil, o app remove a anterior.
--
-- Cada usuário só "lista" a própria pasta: {user_id}/...
-- Os nomes de arquivo agora são {user_id}/avatar-{data}.jpg (um por envio,
-- para o navegador não mostrar a foto antiga do cache).
-- =====================================================================

create policy avatars_select_own on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
