-- No ejecutar este archivo manualmente.
-- La política RLS de usuario único está versionada en la migración
-- 20261212090000_sprint0_usuario_unico_rls para que Prisma la aplique de forma trazable.
DO $$
BEGIN
  RAISE EXCEPTION 'Use npm run prisma:deploy; no ejecute scripts/supabase-rls.sql manualmente.';
END $$;
