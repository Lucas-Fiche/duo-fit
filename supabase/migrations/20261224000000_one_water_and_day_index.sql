-- =============================================================================
-- DuoFit — Auditoria: uma Meta de Água por desafio + índice de check-ins por dia
-- Idempotente: pode rodar de novo sem erro.
-- =============================================================================

-- 1. No máximo uma atividade "Meta de Água" (ícone gota) por desafio ---------
-- Duas gotas permitiriam pontuar a água duas vezes por dia e somariam os litros
-- em dobro no card de Hidratação. Se algum desafio já tiver duas, a migration
-- para com uma mensagem clara (nada é alterado) para decidir qual manter.
do $$
declare
  v_challenge uuid;
begin
  select challenge_id into v_challenge
  from public.activities
  where icon = 'droplet'
  group by challenge_id
  having count(*) > 1
  limit 1;

  if v_challenge is not null then
    raise exception 'O desafio % tem mais de uma atividade com o ícone gota. Troque o ícone das extras antes de rodar esta migration.', v_challenge;
  end if;
end;
$$;

create unique index if not exists activities_one_water_per_challenge
  on public.activities (challenge_id) where icon = 'droplet';

-- 2. Check-ins por dia ---------------------------------------------------------
-- "Hoje", placar, streak, consistência e Hidratação filtram por desafio + dia.
create index if not exists check_ins_challenge_day_idx
  on public.check_ins (challenge_id, local_date);

notify pgrst, 'reload schema';
