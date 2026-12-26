-- =====================================================================
-- Duelo entre Casais: novos mascotes (onças-pintadas e ariranhas)
-- =====================================================================
-- Só amplia a lista aceita em challenge_teams.mascot. Os casais que já
-- existem não mudam. As chaves são as mesmas de src/constants/teams.ts.
-- =====================================================================

alter table public.challenge_teams drop constraint if exists challenge_teams_mascot_check;
alter table public.challenge_teams add constraint challenge_teams_mascot_check
  check (mascot in ('capivara', 'lobo-guara', 'onca-pintada', 'ariranha'));
