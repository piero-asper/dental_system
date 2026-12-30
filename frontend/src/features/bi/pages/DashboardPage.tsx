import { CalendarDays, ClipboardCheck, FileText, Plus, RefreshCw, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RequestError } from '@/shared/components/RequestError';
import { clinicDate, formatDate, formatTime } from '@/shared/lib/clinical';
import { etiquetasEstado, type EstadoCita } from '@/features/citas/api/citasApi';
import { useBiReport } from '../useBiReport';

export function DashboardPage() {
  const { data, query } = useBiReport(true);
  const citasHoy = data ? (data.indicadores.programadas ?? 0) + (data.indicadores.confirmadas ?? 0) + (data.indicadores.atendidas ?? 0) : 0;
  return <section className="patients-page clinical-page dashboard-page">
    <header className="module-header page-header dashboard-header"><div><p className="eyebrow">Resumen operativo</p><h1>Dashboard</h1><p>Agenda próxima, alertas clínicas y tareas que requieren atención.</p></div><div className="inline-actions"><Link className="secondary-button button-icon" to="/pacientes/nuevo"><Users size={17} aria-hidden="true" />Nuevo paciente</Link><Link className="primary-button button-icon" to="/citas?reservar=1"><Plus size={17} aria-hidden="true" />Nueva cita</Link></div></header>
    {query.isPending && <p className="surface state-panel" role="status">Cargando la agenda de hoy…</p>}
    {query.isError && <div className="surface"><RequestError error={query.error} retry={() => { void query.refetch(); }} /></div>}
    {data && <><div className="summary-grid dashboard-summary-grid" aria-label="Resumen operativo">
      <article className="surface summary-card dashboard-summary-card"><span className="dashboard-summary-icon dashboard-summary-icon-agenda"><CalendarDays size={19} aria-hidden="true" /></span><div><span>Citas de hoy</span><strong>{citasHoy}</strong><small>{data.indicadores.confirmadas ?? 0} confirmadas</small></div></article>
      <article className="surface summary-card dashboard-summary-card"><span className="dashboard-summary-icon dashboard-summary-icon-pending"><ClipboardCheck size={19} aria-hidden="true" /></span><div><span>Evoluciones pendientes</span><strong>{data.indicadores.pendientes ?? 0}</strong><small>Atenciones por completar</small></div></article>
      <article className="surface summary-card dashboard-summary-card"><span className="dashboard-summary-icon dashboard-summary-icon-history"><FileText size={19} aria-hidden="true" /></span><div><span>Historias por abrir</span><strong>{data.indicadores.sin_historia ?? 0}</strong><small>Pacientes activos sin historia</small></div></article>
    </div>
      <div className="dashboard-workspace">
      <section className="surface patient-list dashboard-section dashboard-agenda"><div className="section-toolbar"><div><p className="eyebrow">Agenda</p><h2>Próximas citas</h2></div><Link className="text-link" to="/citas">Ver agenda completa</Link></div>
        {data.proximas?.length ? <div className="table-scroll"><table className="patients-table"><thead><tr><th>Hora</th><th>Paciente</th><th>Estado</th><th /></tr></thead><tbody>{data.proximas.slice(0, 5).map((cita) => <tr key={cita.id}><td>{formatDate(cita.fechaInicio)} · {formatTime(cita.fechaInicio)}</td><td><strong>{cita.paciente.apellidos}, {cita.paciente.nombres}</strong></td><td>{etiquetasEstado[cita.estado as EstadoCita] ?? cita.estado}</td><td><Link className="text-link" to={`/citas?fecha=${clinicDate(cita.fechaInicio)}&citaId=${cita.id}`}>Ver cita</Link></td></tr>)}</tbody></table></div> : <div className="empty-state dashboard-empty-state"><CalendarDays size={26} aria-hidden="true" /><div><strong>No hay próximas citas</strong><p>La agenda está disponible para registrar una nueva atención.</p></div><Link className="text-link" to="/citas?reservar=1">Registrar cita</Link></div>}
      </section>
      <section className="surface clinical-note dashboard-section dashboard-actions"><div className="section-toolbar"><div><p className="eyebrow">Seguimiento</p><h2>Accesos rápidos</h2></div><button className="secondary-button button-icon" disabled={query.isFetching} onClick={() => { void query.refetch(); }}><RefreshCw size={16} aria-hidden="true" />Actualizar</button></div><div className="inline-actions"><Link className="secondary-button" to="/historias-clinicas"><FileText size={16} aria-hidden="true" />Historias clínicas</Link><Link className="secondary-button" to="/citas"><CalendarDays size={16} aria-hidden="true" />Gestionar agenda</Link><Link className="secondary-button" to="/reportes"><ClipboardCheck size={16} aria-hidden="true" />Ver reportes</Link></div></section>
      </div>
    </>}
  </section>;
}
