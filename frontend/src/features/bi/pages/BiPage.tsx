import { Link } from 'react-router-dom';
import { Download, RefreshCw } from 'lucide-react';
import { DashboardPage } from './DashboardPage';
import { useBiReport } from '../useBiReport';
import { addDays, formatDateTime } from '@/shared/lib/clinical';
import { RequestError } from '@/shared/components/RequestError';
import { ReporteFinanciero } from '@/shared/components/ReporteFinanciero';

const metrics: Record<string, [string, string]> = {
  atendidas: ['Atenciones realizadas', 'Citas atendidas durante el periodo.'],
  pendientes: ['Evoluciones pendientes', 'Atenciones que aún necesitan su registro clínico.'],
  inasistencias: ['Inasistencias', 'Pacientes que no asistieron a una cita.'],
  sin_historia: ['Historias por abrir', 'Pacientes activos sin historia clínica.']
};

export function PanelPage() { return <DashboardPage />; }
export function ReportesPage() { return <BiPage />; }

function BiPage() {
  const { today, desde, hasta, draftDesde, draftHasta, setDesde, setHasta, setParams, query, data, detalle, metrica, setPagina, setMetrica, seleccionar, exportar, exportError, exportando } = useBiReport(false);
  return <section className="patients-page bi-page"><header className="module-header page-header"><div><p className="eyebrow">Gestión de la clínica</p><h1>Reportes</h1><p>Revisa solo la actividad, los pendientes clínicos y los cobros del periodo.</p></div><button className="secondary-button button-icon" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw size={17} aria-hidden="true" />{query.isFetching ? 'Actualizando…' : 'Actualizar'}</button></header>
    <form className="patient-search surface" onSubmit={(event) => { event.preventDefault(); setParams({ desde: draftDesde, hasta: draftHasta }); setPagina(1); }}><label>Desde<input type="date" required value={draftDesde} max={today} onChange={(event) => setDesde(event.target.value)} /></label><label>Hasta (sin incluir)<input type="date" required value={draftHasta} onChange={(event) => setHasta(event.target.value)} /></label><button className="primary-button">Consultar</button><button type="button" className="secondary-button" onClick={() => { setDesde(today); setHasta(addDays(today, 1)); setParams({ desde: today, hasta: addDays(today, 1) }); }}>Hoy</button><button type="button" className="secondary-button" onClick={() => { const first = today.slice(0, 7) + '-01'; setDesde(first); setHasta(addDays(today, 1)); setParams({ desde: first, hasta: addDays(today, 1) }); }}>Este mes</button></form>
    {query.isPending && <p className="surface state-panel" role="status">Consultando reportes…</p>}{query.isError && <RequestError error={query.error} retry={() => void query.refetch()} />}
    {data && <><p className="bi-cut">Actualizado: {formatDateTime(data.actualizado)} · Colombia (UTC−5)</p><div className="bi-metrics">{Object.entries(metrics).map(([key, [title, hint]]) => <button className={`surface metric-card ${metrica === key ? 'selected' : ''}`} key={key} onClick={() => seleccionar(key)}><span className="metric-label">{title}</span><strong>{data.indicadores[key] ?? 0}</strong><small>{hint}</small></button>)}</div>
      {metrica && <section className="surface clinical-note bi-detail"><div className="section-toolbar"><div><p className="eyebrow">Detalle del periodo</p><h2>{metrics[metrica]?.[0] ?? 'Registros'}</h2></div><div className="inline-actions"><button className="secondary-button button-icon" disabled={exportando} onClick={() => void exportar()}><Download size={17} aria-hidden="true" />{exportando ? 'Exportando…' : 'Exportar CSV'}</button><button className="secondary-button" onClick={() => setMetrica('')}>Cerrar detalle</button></div></div>{exportError != null && <RequestError error={exportError} />}{detalle.isError && <RequestError error={detalle.error} retry={() => void query.refetch()} />}{detalle.isPending && <p role="status">Cargando registros…</p>}{detalle.data && <><p>{detalle.data.total} registros.</p>{detalle.data.items.length ? <div className="table-scroll"><table className="patients-table"><thead><tr><th>Paciente</th><th>Fecha</th><th>Estado</th><th /></tr></thead><tbody>{detalle.data.items.map((item) => <tr key={item.id}><td>{item.paciente}</td><td>{item.fecha ? formatDateTime(item.fecha) : 'Situación actual'}</td><td>{item.estado}</td><td>{item.tipo === 'cita' ? <Link className="text-link" to="/citas">Ver agenda</Link> : <Link className="text-link" to="/historias-clinicas">Ver historias</Link>}</td></tr>)}</tbody></table></div> : <p className="empty-state">Sin registros para este indicador.</p>}</>}</section>}
      <ReporteFinanciero key={`${desde}:${hasta}`} desde={desde} hasta={hasta} compacto />
    </>}
  </section>;
}
