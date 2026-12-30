import { type MouseEvent, type ReactNode, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, Search, X } from 'lucide-react';
import { ApiError } from '@/shared/lib/apiClient';
import { ListaPaginacion } from '@/shared/components/ListaPaginacion';
import { RequestError } from '@/shared/components/RequestError';
import { confirmDiscard } from '@/shared/components/UnsavedChanges';
import { pacientesApi } from '@/features/pacientes/api/pacientesApi';
import { historiasApi } from '../api/historiasApi';
import { HistoriaForm } from '../components/HistoriaForm';
import { Evoluciones } from '../components/Evoluciones';
import { Odontograma } from '../components/Odontograma';
import { Auditoria } from '../components/Auditoria';

const tabs = ['Antecedentes', 'Evoluciones', 'Odontograma', 'Auditoría'];

export function HistoriasClinicasPage() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(''), [pagina, setPagina] = useState(1);
  const [pacienteId, setPacienteId] = useState(() => params.get('pacienteId') ?? '');
  const list = useQuery({ queryKey: ['pacientes', 'historias-clinicas', q, pagina], queryFn: ({ signal }) => pacientesApi.listar({ q, estado: 'todos', pagina, orden: 'asc' }, signal), retry: false });
  const citaId = pacienteId === params.get('pacienteId') ? params.get('citaId') ?? '' : '';
  const initialTab = pacienteId === params.get('pacienteId') && params.get('tab') === 'evoluciones' ? 1 : 0;

  return <section className="patients-page clinical-page">
    <header className="module-header page-header"><div><p className="eyebrow">Atención del paciente</p><h1>Historias clínicas</h1><p>Busca un paciente registrado y consulta o actualiza su historia sin salir de esta pantalla.</p></div></header>
    <div className="surface patient-search" role="search" aria-label="Buscar pacientes para historia clínica">
      <label className="search-field">Buscar paciente<span className="search-input"><Search size={18} aria-hidden="true" /><input type="search" maxLength={100} placeholder="Nombre, apellido o teléfono" value={q} onChange={(event) => { setQ(event.target.value); setPagina(1); }} /></span></label>
    </div>
    {list.isPending && <p className="surface state-panel" role="status">Cargando pacientes…</p>}
    {list.isError && <div className="surface"><RequestError error={list.error} retry={() => { void list.refetch(); }} /></div>}
    {list.data && <div className="surface patient-list clinical-patient-list"><div className="list-summary" role="status">{list.data.total} {list.data.total === 1 ? 'paciente registrado' : 'pacientes registrados'}</div>
      {list.data.items.length ? <div className="table-scroll"><table className="patients-table"><thead><tr><th scope="col">Paciente</th><th scope="col">Contacto</th><th scope="col">Estado</th><th scope="col">Historia clínica</th></tr></thead><tbody>
        {list.data.items.map((paciente) => <tr key={paciente.id}><td><button type="button" className="patient-name clinical-patient-select" onClick={() => setPacienteId(paciente.id)}><FileText size={17} aria-hidden="true" />{paciente.apellidos}, {paciente.nombres}</button></td><td>{paciente.telefono || 'Sin teléfono'}</td><td><span className={`status-badge ${paciente.activo ? 'active' : 'inactive'}`}>{paciente.activo ? 'Activo' : 'Inactivo'}</span></td><td><button type="button" className="secondary-button" onClick={() => setPacienteId(paciente.id)}>Abrir historia</button></td></tr>)}
      </tbody></table></div> : <div className="empty-state"><FileText size={32} aria-hidden="true" /><h2>No hay pacientes para mostrar</h2><p>{q ? 'Prueba con otro nombre, apellido o teléfono.' : 'Registra un paciente para abrir su historia clínica.'}</p></div>}
      <ListaPaginacion pagina={pagina} totalPaginas={list.data.totalPaginas} onChange={setPagina} />
    </div>}
    {pacienteId && <HistoriaModal onClose={() => setPacienteId('')}><HistoriaPaciente key={pacienteId} pacienteId={pacienteId} citaId={citaId} initialTab={initialTab} /></HistoriaModal>}
  </section>;
}

function HistoriaModal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape' && confirmDiscard()) onClose(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);
  function closeFromBackdrop(event: MouseEvent<HTMLDivElement>) { if (event.target === event.currentTarget && confirmDiscard()) onClose(); }
  return <div className="patient-modal-backdrop" onMouseDown={closeFromBackdrop}>
    <section className="patient-modal clinical-history-modal" role="dialog" aria-modal="true" aria-labelledby="historia-modal-title">
      <header className="patient-modal-header"><div><p className="eyebrow">Atención del paciente</p><h2 id="historia-modal-title">Historia clínica</h2><p>Consulta y actualiza la información clínica sin cambiar de página.</p></div><button className="patient-modal-close" type="button" aria-label="Cerrar historia clínica" onClick={() => { if (confirmDiscard()) onClose(); }}><X size={20} aria-hidden="true" /></button></header>
      <div className="patient-modal-content">{children}</div>
    </section>
  </div>;
}

function HistoriaPaciente({ pacienteId, citaId, initialTab }: { pacienteId: string; citaId: string; initialTab: number }) {
  const client = useQueryClient(), [tab, setTab] = useState(initialTab), [saved, setSaved] = useState(false);
  const [reload, setReload] = useState(0);
  const query = useQuery({ queryKey: ['historia-clinica', pacienteId], queryFn: ({ signal }) => historiasApi.obtener(pacienteId, signal), retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false });
  const missing = query.error instanceof ApiError && query.error.status === 404;
  async function refresh() { await Promise.all([client.invalidateQueries({ queryKey: ['historia-clinica', pacienteId] }), client.invalidateQueries({ queryKey: ['auditoria-clinica', pacienteId] }), client.invalidateQueries({ queryKey: ['evoluciones', pacienteId] }), client.invalidateQueries({ queryKey: ['odontograma', pacienteId] }), client.invalidateQueries({ queryKey: ['paciente-resumen-ficha', pacienteId] }), client.invalidateQueries({ queryKey: ['pacientes'] }), client.invalidateQueries({ queryKey: ['bi'] })]); }
  async function onSaved() { setSaved(true); await refresh(); }

  return <div className="clinical-history-content">{saved && <p className="success-message" role="status">Los datos clínicos se guardaron correctamente.</p>}
    {query.isPending && <p className="state-panel" role="status">Cargando historia clínica…</p>}
    {query.isError && !missing && <RequestError error={query.error} retry={() => { void query.refetch(); }} />}
    {missing && <HistoriaForm pacienteId={pacienteId} onSaved={onSaved} />}
    {query.data && <><div className="clinical-banner surface"><div><p className="eyebrow">Historia del paciente</p><h2>{query.data.paciente.apellidos}, {query.data.paciente.nombres}</h2></div><div className={query.data.alergias ? 'clinical-alert' : 'clinical-summary'}><strong>Alergias</strong><p>{query.data.alergias || (query.data.alergiasRevisadas ? 'Ninguna reportada' : 'Sin registrar / pendiente de revisión')}</p></div><div className="clinical-summary"><strong>Medicamentos</strong><p>{query.data.medicamentos || (query.data.medicamentosRevisados ? 'Ninguno reportado' : 'Sin registrar / pendiente de revisión')}</p></div></div><div className="section-toolbar"><button className="secondary-button" onClick={() => { if (!confirmDiscard()) return; setSaved(false); setReload((current) => current + 1); void refresh(); }}>Recargar historia</button></div>
      <div className="clinical-tabs" aria-label="Secciones de historia">{tabs.map((title, index) => <button key={title} className={tab === index ? 'selected' : ''} aria-pressed={tab === index} onClick={() => { if (index !== tab && !confirmDiscard()) return; setTab(index); setSaved(false); }}>{title}</button>)}</div>
      {tab === 0 && <HistoriaForm key={`${query.data.updatedAt}-${reload}`} pacienteId={pacienteId} historia={query.data} onSaved={onSaved} />}
      {tab === 1 && <Evoluciones key={reload} historia={query.data} citaId={citaId} onSaved={onSaved} />}
      {tab === 2 && <Odontograma key={reload} historia={query.data} onSaved={onSaved} />}
      {tab === 3 && <Auditoria pacienteId={pacienteId} />}
    </>}
  </div>;
}
