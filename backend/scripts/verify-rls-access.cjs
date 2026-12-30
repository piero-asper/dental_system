// Prueba exclusiva para el proyecto Supabase de prueba.
// No carga .env ni imprime tokens, URLs, UUIDs, correos ni respuestas con datos.
const required = [
  'TEST_SUPABASE_URL',
  'TEST_SUPABASE_ANON_KEY',
  'TEST_API_URL',
  'TEST_AUTHORIZED_ACCESS_TOKEN',
  'TEST_SECOND_ACCOUNT_ACCESS_TOKEN',
  'TEST_PACIENTE_ID',
  'TEST_PAGO_ID',
  'TEST_INSUMO_ID'
];

const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.log(`Faltan variables de prueba: ${missing.join(', ')}`);
  process.exitCode = 1;
}

if (missing.length === 0) {
  const targets = [
    { name: 'pacientes', api: '/pacientes?pagina=1&tamanoPagina=1', table: 'pacientes', query: `id=eq.${encodeURIComponent(process.env.TEST_PACIENTE_ID)}` },
    { name: 'historias', api: `/historias-clinicas/${encodeURIComponent(process.env.TEST_PACIENTE_ID)}`, table: 'historias_clinicas', query: `paciente_id=eq.${encodeURIComponent(process.env.TEST_PACIENTE_ID)}` },
    { name: 'pagos', api: '/pagos?pagina=1&tamanoPagina=1', table: 'pagos', query: `id=eq.${encodeURIComponent(process.env.TEST_PAGO_ID)}` },
    { name: 'inventario', api: '/inventario?pagina=1&tamanoPagina=1', table: 'insumos', query: `id=eq.${encodeURIComponent(process.env.TEST_INSUMO_ID)}` }
  ];

  const scenarios = [
    { name: 'sin_sesion', token: undefined, expectedApi: 401, directBlocked: true },
    { name: 'segunda_cuenta', token: process.env.TEST_SECOND_ACCOUNT_ACCESS_TOKEN, expectedApi: 403, directBlocked: true },
    { name: 'autorizado', token: process.env.TEST_AUTHORIZED_ACCESS_TOKEN, expectedApi: 200, directBlocked: false }
  ];

  function apiHeaders(token) {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  function directHeaders(token) {
    return {
      apikey: process.env.TEST_SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token ?? process.env.TEST_SUPABASE_ANON_KEY}`
    };
  }

  async function asJson(response) {
    try { return await response.json(); } catch { return undefined; }
  }

  async function main() {
    const results = [];

    for (const target of targets) {
      for (const scenario of scenarios) {
        const apiResponse = await fetch(`${process.env.TEST_API_URL.replace(/\/$/, '')}/api${target.api}`, {
          headers: apiHeaders(scenario.token)
        });
        const apiOk = apiResponse.status === scenario.expectedApi;
        results.push({ recurso: target.name, canal: 'API', escenario: scenario.name, estado: apiResponse.status, resultado: apiOk ? 'OK' : 'FALLO' });

        const directResponse = await fetch(`${process.env.TEST_SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${target.table}?select=id&${target.query}`, {
          headers: directHeaders(scenario.token)
        });
        const body = await asJson(directResponse);
        const noRows = Array.isArray(body) && body.length === 0;
        const hasExpectedRow = Array.isArray(body) && body.length >= 1;
        const directOk = scenario.directBlocked ? directResponse.status >= 400 || noRows : directResponse.ok && hasExpectedRow;
        results.push({ recurso: target.name, canal: 'Supabase RLS', escenario: scenario.name, estado: directResponse.status, resultado: directOk ? 'OK' : 'FALLO' });
      }
    }

    console.table(results);
    if (results.some((result) => result.resultado === 'FALLO')) process.exitCode = 1;
  }

  void main().catch(() => {
    console.log('La verificacion de RLS no pudo completarse.');
    process.exitCode = 1;
  });
}
