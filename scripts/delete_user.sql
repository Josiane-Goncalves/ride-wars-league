-- ============================================================
-- Ride Wars League — Deleção segura de usuário
-- Uso: Supabase Dashboard → SQL Editor → colar e executar
-- Substitua o email na linha marcada abaixo
-- ============================================================

DO $$
DECLARE
  v_uid uuid;
  v_email text := 'usuario@exemplo.com'; -- << TROCAR AQUI
BEGIN
  SELECT id INTO v_uid FROM auth.users WHERE email = v_email;

  IF v_uid IS NULL THEN
    RAISE NOTICE 'Usuário "%" não encontrado.', v_email;
    RETURN;
  END IF;

  RAISE NOTICE 'Deletando usuário % (%)', v_email, v_uid;

  -- 1. Participações em desafios (mais dependente)
  DELETE FROM public.challenge_participants WHERE user_id = v_uid;

  -- 2. Registros independentes do usuário
  DELETE FROM public.boss_defeats        WHERE user_id = v_uid;
  DELETE FROM public.mission_completions WHERE user_id = v_uid;
  DELETE FROM public.taunts
    WHERE from_user_id = v_uid OR to_user_id = v_uid;

  -- 3. Remover o usuário de grupos (como membro)
  DELETE FROM public.group_members WHERE user_id = v_uid;

  -- 4. Pedais
  DELETE FROM public.rides WHERE user_id = v_uid;

  -- 5. Grupos criados pelo usuário — limpa toda dependência antes
  DELETE FROM public.challenge_participants cp
    USING public.challenges c
    WHERE cp.challenge_id = c.id
      AND c.group_id IN (SELECT id FROM public.groups WHERE created_by = v_uid);

  DELETE FROM public.challenges
    WHERE group_id IN (SELECT id FROM public.groups WHERE created_by = v_uid);

  DELETE FROM public.group_members
    WHERE group_id IN (SELECT id FROM public.groups WHERE created_by = v_uid);

  DELETE FROM public.groups WHERE created_by = v_uid;

  -- 6. Desafios criados pelo usuário em grupos de terceiros (FK created_by → profiles)
  DELETE FROM public.challenge_participants cp
    USING public.challenges c
    WHERE cp.challenge_id = c.id AND c.created_by = v_uid;

  DELETE FROM public.challenges WHERE created_by = v_uid;

  -- 7. Perfil
  DELETE FROM public.profiles WHERE id = v_uid;

  -- 7. Conta auth (necessita permissão de service role — funciona no SQL Editor)
  DELETE FROM auth.users WHERE id = v_uid;

  RAISE NOTICE 'Usuário % removido com sucesso.', v_email;
END $$;
