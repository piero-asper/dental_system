-- Sprint 0: usuario unico autorizado.
-- El UUID se carga despues, desde SQL Editor y nunca se versiona en Git.

CREATE TABLE public.configuracion_acceso_usuario (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  auth_user_id uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.configuracion_acceso_usuario ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.configuracion_acceso_usuario FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.es_usuario_autorizado()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.configuracion_acceso_usuario acceso
      WHERE acceso.singleton = true
        AND acceso.auth_user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.es_usuario_autorizado() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.es_usuario_autorizado() TO anon, authenticated;

DO $$
DECLARE
  tabla text;
  politica text;
  tablas_dominio constant text[] := ARRAY[
    'pacientes',
    'citas',
    'historias_clinicas',
    'evoluciones_clinicas',
    'odontograma_piezas',
    'auditoria_historias_clinicas',
    'agenda_versiones',
    'agenda_bloqueos',
    'cita_eventos',
    'tratamientos',
    'presupuestos',
    'presupuesto_items',
    'pagos',
    'comprobantes',
    'caja_movimientos',
    'secuencias_comprobantes',
    'insumos',
    'inventario_movimientos'
  ];
  tablas_internas constant text[] := ARRAY[
    '_prisma_migrations',
    'configuracion_acceso_usuario'
  ];
BEGIN
  FOREACH tabla IN ARRAY tablas_dominio LOOP
    IF to_regclass(format('public.%I', tabla)) IS NULL THEN
      RAISE EXCEPTION 'Sprint 0 RLS: no existe la tabla obligatoria public.%', tabla;
    END IF;

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tabla);

    FOR politica IN
      SELECT policyname
      FROM pg_policies
      WHERE schemaname = 'public' AND tablename = tabla
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', politica, tabla);
    END LOOP;

    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', tabla);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated', tabla);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.es_usuario_autorizado()) WITH CHECK (public.es_usuario_autorizado())',
      'usuario_unico_' || tabla,
      tabla
    );
  END LOOP;

  FOREACH tabla IN ARRAY tablas_internas LOOP
    IF to_regclass(format('public.%I', tabla)) IS NULL THEN
      RAISE EXCEPTION 'Sprint 0 RLS: no existe la tabla interna public.%', tabla;
    END IF;

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tabla);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', tabla);
  END LOOP;
END $$;

-- Inventario del proyecto de prueba: debe devolver cero filas antes de aprobar el despliegue.
SELECT c.relname AS tabla_publica_fuera_del_inventario
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('r', 'p')
  AND c.relname <> ALL (ARRAY[
    'pacientes',
    'citas',
    'historias_clinicas',
    'evoluciones_clinicas',
    'odontograma_piezas',
    'auditoria_historias_clinicas',
    'agenda_versiones',
    'agenda_bloqueos',
    'cita_eventos',
    'tratamientos',
    'presupuestos',
    'presupuesto_items',
    'pagos',
    'comprobantes',
    'caja_movimientos',
    'secuencias_comprobantes',
    'insumos',
    'inventario_movimientos',
    '_prisma_migrations',
    'configuracion_acceso_usuario'
  ])
ORDER BY c.relname;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind IN ('r', 'p')
      AND (
        NOT c.relrowsecurity
        OR has_table_privilege('anon', c.oid, 'SELECT')
        OR has_table_privilege('anon', c.oid, 'INSERT')
        OR has_table_privilege('anon', c.oid, 'UPDATE')
        OR has_table_privilege('anon', c.oid, 'DELETE')
      )
  ) THEN
    RAISE EXCEPTION 'Sprint 0 RLS: existe una tabla public sin RLS o con permisos anonimos.';
  END IF;
END $$;

-- Debe devolver cero filas. Si aparece una tabla, no se autoriza el despliegue.
SELECT
  c.relname AS tabla,
  c.relrowsecurity AS rls_habilitada,
  has_table_privilege('anon', c.oid, 'SELECT') AS anon_select,
  has_table_privilege('anon', c.oid, 'INSERT') AS anon_insert,
  has_table_privilege('anon', c.oid, 'UPDATE') AS anon_update,
  has_table_privilege('anon', c.oid, 'DELETE') AS anon_delete
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('r', 'p')
  AND (
    NOT c.relrowsecurity
    OR has_table_privilege('anon', c.oid, 'SELECT')
    OR has_table_privilege('anon', c.oid, 'INSERT')
    OR has_table_privilege('anon', c.oid, 'UPDATE')
    OR has_table_privilege('anon', c.oid, 'DELETE')
  )
ORDER BY c.relname;
