-- =====================================================================
-- DuoFit — Remover o próprio check-in
-- =====================================================================
-- Só quem publicou remove, e só com o desafio em andamento (desafio
-- encerrado preserva o resultado). A remoção passa SEMPRE pela função
-- delete_check_in: a tabela continua sem permissão de DELETE para o app,
-- porque remover um check-in exige ajustar outras linhas que a RLS não
-- deixaria o usuário mexer:
--   - Treino em Casal: o check-in do parceiro NÃO é apagado. A cópia dele
--     vira um treino individual (sem a foto de quem removeu) e o bônus do
--     dia sai, a não ser que haja outro treino junto. Se quem remove é o
--     dono da cópia, o original deixa de ser "junto" (sem bônus fantasma).
--   - Placar Competitivo: se o removido pontuava na categoria do dia, o
--     próximo check-in da mesma categoria naquele dia passa a pontuar.
--   - Day Off: se era o único treino do dia e havia um Day Off estornado
--     nesse dia, ele volta a valer (se ainda couber no saldo).
--   - Reações caem junto (on delete cascade).
-- Placar, meta, sequência, conquistas e estatísticas são calculados a
-- partir dos check-ins, então se ajustam sozinhos.
--
-- A foto fica no Storage: a função devolve o caminho e o app apaga o
-- arquivo (a policy checkin_photos_delete só deixa apagar a própria pasta).
-- =====================================================================

create or replace function public.delete_check_in(p_check_in_id uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_ci      public.check_ins;
  v_ch      public.challenges;
  v_partner uuid;
  v_used    int;
begin
  if v_uid is null then
    raise exception 'Não autenticado' using errcode = '28000';
  end if;

  select * into v_ci from public.check_ins where id = p_check_in_id for update;
  -- Check-in de outra pessoa responde igual a inexistente.
  if not found or v_ci.user_id <> v_uid then
    raise exception 'Check-in não encontrado' using errcode = 'P0001';
  end if;
  if v_ci.kind <> 'activity' then
    raise exception 'Só dá para remover check-ins de atividade' using errcode = 'P0001';
  end if;

  select * into v_ch from public.challenges where id = v_ci.challenge_id;
  if v_ch.status <> 'active' or (now() at time zone v_ch.timezone)::date > v_ch.end_date then
    raise exception 'O desafio já terminou: os check-ins não podem mais ser removidos' using errcode = 'P0001';
  end if;

  -- Mesmas travas do insert (pessoa + dia; os dois, na mesma ordem, se for
  -- treino junto): uma remoção nunca cruza com um check-in sendo publicado.
  if v_ci.trained_together then
    select user_id into v_partner from public.challenge_members
    where challenge_id = v_ci.challenge_id and user_id <> v_uid;
  end if;
  if v_partner is not null then
    perform pg_advisory_xact_lock(hashtext('checkin:' || least(v_uid, v_partner)::text || ':' || v_ci.local_date::text));
    perform pg_advisory_xact_lock(hashtext('checkin:' || greatest(v_uid, v_partner)::text || ':' || v_ci.local_date::text));
  end if;
  perform pg_advisory_xact_lock(hashtext('checkin:' || v_uid::text || ':' || v_ci.local_date::text));

  -- Treino em Casal ------------------------------------------------------
  if v_ci.source_check_in_id is not null then
    -- Removendo a minha cópia: o treino de quem publicou deixa de ser "junto".
    update public.check_ins set trained_together = false where id = v_ci.source_check_in_id;
  elsif v_ci.trained_together then
    -- Removendo o original: a cópia do parceiro fica, como treino individual.
    -- Soltar o vínculo ANTES do delete evita o cascade apagar a cópia.
    update public.check_ins
       set source_check_in_id = null,
           trained_together   = false,
           photo_path         = case when photo_path = v_ci.photo_path then null else photo_path end
     where source_check_in_id = v_ci.id;
  end if;

  delete from public.check_ins where id = v_ci.id;

  -- Placar Competitivo: o próximo da mesma categoria no dia herda a pontuação.
  if v_ci.competitive_points > 0 then
    update public.check_ins set competitive_points = points
     where id = (
       select ci.id from public.check_ins ci
       where ci.user_id = v_uid and ci.challenge_id = v_ci.challenge_id
         and ci.kind = 'activity' and ci.activity_id = v_ci.activity_id
         and ci.local_date = v_ci.local_date
       order by ci.created_at
       limit 1
     );
  end if;

  -- Day Off estornado volta a valer se o dia ficou sem treino.
  if v_ci.is_workout and not exists (
    select 1 from public.check_ins ci
    where ci.user_id = v_uid and ci.challenge_id = v_ci.challenge_id
      and ci.kind = 'activity' and ci.is_workout and ci.local_date = v_ci.local_date
  ) then
    select count(*) into v_used from public.check_ins
    where challenge_id = v_ci.challenge_id and user_id = v_uid
      and kind = 'day_off' and refunded_at is null;
    if v_used < v_ch.immunity_cards_per_person then
      update public.check_ins set refunded_at = null
       where challenge_id = v_ci.challenge_id and user_id = v_uid
         and kind = 'day_off' and local_date = v_ci.local_date and refunded_at is not null;
    end if;
  end if;

  -- Foto para o app apagar: só se for da minha pasta e ninguém mais usar.
  if v_ci.photo_path is not null
     and v_ci.photo_path like v_ci.challenge_id::text || '/' || v_uid::text || '/%'
     and not exists (select 1 from public.check_ins where photo_path = v_ci.photo_path) then
    return v_ci.photo_path;
  end if;
  return null;
end;
$$;

revoke execute on function public.delete_check_in(uuid) from public, anon;
grant execute on function public.delete_check_in(uuid) to authenticated;

-- A tabela segue sem DELETE direto pelo app: só a função acima remove.
revoke delete on public.check_ins from anon, authenticated;

notify pgrst, 'reload schema';
