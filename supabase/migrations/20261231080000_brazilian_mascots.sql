-- =====================================================================
-- Duelo entre Casais: araras-canindé, tucanos e veados-campeiros
-- =====================================================================
-- Entram no lugar de onças-pintadas, ariranhas e lobos-guará. Só amplia a
-- lista aceita em challenge_teams.mascot: as chaves antigas continuam
-- valendo, porque há casais (e versões do app) que ainda as usam. O app
-- novo mostra os antigos como os novos (LEGACY_MASCOTS, em
-- src/constants/teams.ts) e não os oferece mais.
-- =====================================================================

alter table public.challenge_teams drop constraint if exists challenge_teams_mascot_check;
alter table public.challenge_teams add constraint challenge_teams_mascot_check
  check (mascot in (
    'capivara', 'arara-caninde', 'tucano', 'veado-campeiro',
    -- Aposentados:
    'onca-pintada', 'ariranha', 'lobo-guara'
  ));
