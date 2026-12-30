// Read-only diagnostics. Never print environment values, tokens or user credentials.
const { PrismaClient } = require('@prisma/client');
const fs = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');
const backendEnv = path.resolve(__dirname, '../.env');
if (fs.existsSync(backendEnv)) process.loadEnvFile(backendEnv);
// Only known diagnostic codes: never emit an exception message containing configuration.
function reason(error) {
  const code = error?.cause?.code ?? error?.errorCode ?? error?.code;
  const known = ['ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED', 'ETIMEDOUT', 'ENETUNREACH', 'ECONNRESET', 'UND_ERR_CONNECT_TIMEOUT', 'CERT_HAS_EXPIRED', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'P1000', 'P1001', 'P1002', 'P1017'];
  return known.includes(code) ? ` (${code})` : error?.name === 'TimeoutError' ? ' (tiempo de espera agotado)' : '';
}

const tables = ['pacientes', 'citas', 'historias_clinicas', 'evoluciones_clinicas',
  'odontograma_piezas', 'auditoria_historias_clinicas', 'tratamientos', 'presupuestos',
  'presupuesto_items', 'pagos', 'comprobantes', 'caja_movimientos', 'insumos', 'inventario_movimientos','agenda_versiones','agenda_bloqueos','cita_eventos','secuencias_comprobantes'];

async function main() {
  const frontendPath = path.resolve(__dirname, '../../frontend/.env');
  const file = fs.existsSync(frontendPath) ? parseEnv(fs.readFileSync(frontendPath, 'utf8')) : {};
  const frontend = {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL ?? file.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY ?? file.VITE_SUPABASE_ANON_KEY
  };
  console.log('Frontend configurado:', Boolean(frontend.VITE_SUPABASE_URL && frontend.VITE_SUPABASE_ANON_KEY));
  console.log('Frontend y backend usan el mismo proyecto:', frontend.VITE_SUPABASE_URL === process.env.SUPABASE_URL);
  if (!frontend.VITE_SUPABASE_URL || !frontend.VITE_SUPABASE_ANON_KEY || frontend.VITE_SUPABASE_URL !== process.env.SUPABASE_URL) {
    process.exitCode = 1;
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_AUTH_KEY;
  const prisma = new PrismaClient();
  if (url && key) {
    try {
      const response = await fetch(url.replace(/\/$/, '') + '/auth/v1/settings', {
        headers: { apikey: key }, signal: AbortSignal.timeout(10000), redirect: 'error'
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      console.log('Registro publico desactivado:', result.disable_signup === true);
      console.log('Acceso anonimo desactivado:', result.external?.anonymous_users === false);
      console.log('Acceso con correo habilitado:', result.external?.email === true);
      if (result.disable_signup !== true || result.external?.anonymous_users !== false || result.external?.email !== true) process.exitCode = 1;
    } catch (error) { console.log('No se pudo verificar Supabase Auth' + reason(error)); process.exitCode = 1; }
  } else { console.log('Falta configurar Supabase en backend.'); process.exitCode = 1; }

  try {
    const rows = await prisma.$queryRaw`
      SELECT c.relname AS tabla, c.relrowsecurity AS rls,
        (SELECT count(*)::int FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = c.relname) AS politicas,
        has_table_privilege('anon', c.oid, 'SELECT,INSERT,UPDATE,DELETE') AS permisos_anon
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind = 'r'
    `;
    const domain = rows.filter((row) => tables.includes(row.tabla));
    const configuration = rows.find((row) => row.tabla === 'configuracion_acceso_usuario');
    const unprotected = rows.filter((row) => !row.rls || row.permisos_anon);
    console.table(rows.map((row) => ({ tabla: row.tabla, rls: row.rls, politicas: row.politicas, permisosAnon: row.permisos_anon })));
    if (domain.length !== tables.length || domain.some((row) => !row.rls || row.politicas !== 1 || row.permisos_anon)) {
      process.exitCode = 1;
    }
    if (!configuration || !configuration.rls || configuration.politicas !== 0 || configuration.permisos_anon || unprotected.length > 0) process.exitCode = 1;
    const policies = await prisma.$queryRaw`
      SELECT tablename, roles::text AS roles, cmd, qual, with_check
      FROM pg_policies WHERE schemaname = 'public'
    `;
    const domainPolicies = policies.filter((row) => tables.includes(row.tablename));
    const restrictsAccess = (value) => /^(?:public\.)?es_usuario_autorizado\(\)$/.test(String(value).trim());
    const expected = domainPolicies.length === tables.length && domainPolicies.every((row) =>
      row.roles === '{authenticated}' && row.cmd === 'ALL' &&
      restrictsAccess(row.qual) && restrictsAccess(row.with_check));
    console.log('Politicas de usuario unico verificadas:', expected);
    if (!expected) process.exitCode = 1;
    const authorized = await prisma.configuracionAccesoUsuario.findMany({ select: { authUserId: true }, take: 2 });
    if (authorized.length !== 1 || !url || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.log('Se requiere una fila de acceso y configuración administrativa para verificar la cuenta.');
      process.exitCode = 1;
      return;
    }
    // Otras identidades de Auth no otorgan acceso. Consultar solo la incluida en la lista.
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const endpoint = new URL('/auth/v1/admin/users/' + authorized[0].authUserId, url);
    const response = await fetch(endpoint, {
      headers: { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey },
      signal: AbortSignal.timeout(10000), redirect: 'error'
    });
    const user = response.ok ? await response.json() : null;
    const confirmed = user?.id === authorized[0].authUserId && Boolean(user.email_confirmed_at)
      && user.role === 'authenticated' && !user.is_anonymous && !user.deleted_at
      && (!user.banned_until || Date.parse(user.banned_until) <= Date.now());
    console.log('Una sola cuenta autorizada, activa y confirmada:', confirmed);
    if (!confirmed) process.exitCode = 1;
  } catch (error) { console.log(`No se pudo inspeccionar RLS en PostgreSQL${reason(error)}.`); process.exitCode = 1; }
  finally { await prisma.$disconnect(); }
}
void main().catch(() => { console.log('No se pudo completar la verificacion.'); process.exitCode = 1; });
