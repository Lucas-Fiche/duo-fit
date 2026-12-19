-- =====================================================================
-- Prévia do convite com mais contexto (meta e prêmios)
--
-- A tela /convite/:codigo mostra, antes de "Entrar no desafio": nome do
-- desafio, primeiro nome de quem criou, início, duração, meta cooperativa
-- e os dois prêmios.
--
-- Segurança: SECURITY DEFINER com projeção fechada. Devolve só esses
-- metadados do desafio; nada de peso, e-mail, fotos, avatar ou check-ins.
-- Do criador sai apenas o primeiro nome. Continua exigindo login
-- (anon não executa) e só responde a quem já tem o código de 6 caracteres.
--
-- O tipo de retorno mudou, então a função é recriada (DROP + CREATE) e
-- as permissões são dadas de novo.
-- =====================================================================

drop function if exists public.get_invite_preview(text);

create function public.get_invite_preview(p_code text)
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
         public.get_invite_status(c.invite_code) = 'open'
  from public.challenges c
  join public.profiles p on p.id = c.created_by
  left join public.challenge_rewards x1 on x1.challenge_id = c.id and x1.kind = 'x1'
  left join public.challenge_rewards coop on coop.challenge_id = c.id and coop.kind = 'coop'
  where c.invite_code = public.normalize_invite_code(p_code);
$$;

revoke execute on function public.get_invite_preview(text) from public, anon, authenticated;
grant execute on function public.get_invite_preview(text) to authenticated;

notify pgrst, 'reload schema';
