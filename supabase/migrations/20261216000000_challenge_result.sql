-- =====================================================================
-- DuoFit — Tela de fim do desafio
--
-- 1. "Já vi o resultado": cada pessoa vê a tela de resultado uma vez,
--    antes do Lobby. A marcação fica no servidor (vale em todo aparelho).
-- 2. Push no dia seguinte ao fim: "🏁 O desafio acabou!".
--
-- Pode ser rodada mais de uma vez sem erro.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Resultado visto
-- ---------------------------------------------------------------------
alter table public.challenge_members
  add column if not exists result_seen_at timestamptz;

-- O app não tem UPDATE em challenge_members: a marcação passa por esta
-- função, que só mexe na linha do próprio usuário e só depois do fim.
create or replace function public.mark_challenge_result_seen(p_challenge_id uuid)
returns void
language sql security definer set search_path = ''
as $$
  update public.challenge_members m
     set result_seen_at = now()
    from public.challenges c
   where c.id = m.challenge_id
     and m.challenge_id = p_challenge_id
     and m.user_id = auth.uid()
     and m.result_seen_at is null
     and c.status = 'active'
     and c.end_date < (now() at time zone c.timezone)::date;
$$;


-- ---------------------------------------------------------------------
-- 2. Push "O desafio acabou!" (dia seguinte ao último dia)
-- ---------------------------------------------------------------------
-- Vai para os dois, sem preferência para desligar: é um aviso único.
create or replace function private.send_challenge_ended_notices()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_notifications jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
           'user_id', m.user_id,
           'title',   '🏁 O desafio acabou!',
           'body',    format('“%s” chegou ao fim. Veja quem venceu o X1 e se vocês bateram a meta 🏆', c.name),
           'url',     '/resultado/' || c.id,
           'tag',     'result-' || c.id
         )), '[]'::jsonb)
  into v_notifications
  from public.challenges c
  join public.challenge_members m on m.challenge_id = c.id
  where c.status = 'active'
    -- "ontem" no fuso do desafio = último dia
    and c.end_date = (now() at time zone c.timezone)::date - 1;

  perform private.send_push(v_notifications);
  return jsonb_array_length(v_notifications);
end;
$$;

-- Todos os dias às 12:00 UTC = 9h em Brasília (mesmo nome = substitui).
select cron.schedule(
  'duofit-challenge-ended',
  '0 12 * * *',
  $$ select private.send_challenge_ended_notices(); $$
);


-- ---------------------------------------------------------------------
-- 3. Permissões
-- ---------------------------------------------------------------------
revoke execute on function
  public.mark_challenge_result_seen(uuid),
  private.send_challenge_ended_notices()
from public, anon, authenticated;

grant execute on function public.mark_challenge_result_seen(uuid) to authenticated;

notify pgrst, 'reload schema';
