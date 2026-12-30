// @vitest-environment jsdom
vi.mock('@/shared/components/ReporteFinanciero', () => ({ ReporteFinanciero: () => <div>Resumen de caja</div> }));
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PanelPage, ReportesPage } from './pages/BiPage';
import { clinicDate } from '@/shared/lib/clinical';

const mocks = vi.hoisted(() => ({ apiClient: vi.fn() }));
vi.mock('@/shared/lib/apiClient', () => ({ apiClient: mocks.apiClient }));
const snapshot = () => ({ corte: 'snapshot', actualizado: '2026-10-18T15:00:00Z', desde: '2026-10-01', hasta: '2026-10-19', parcial: true, comparacion: { desde: '2026-09-01T05:00:00Z', hasta: '2026-09-18T15:00:00Z', actualHasta: '2026-10-18T15:00:00Z' }, indicadores: { programadas: 1, confirmadas: 2, atendidas: 3, pendientes: 4, sin_historia: 5, inasistencias: 6 }, variaciones: {}, tasaInasistencia: null, tasaCancelacion: null, ocupacion: { porcentaje: null, minutosDisponibles: 0, minutosReservados: 0, diasSinHorario: 0 }, series: [], demanda: [], proximas: [{ id: 'cita', pacienteId: 'patient', fechaInicio: '2026-10-25T14:00:00Z', estado: 'CONFIRMADA', paciente: { nombres: 'Lucia', apellidos: 'Torres' } }] });
function start(panel = false) { const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); render(<QueryClientProvider client={client}><MemoryRouter>{panel ? <PanelPage /> : <ReportesPage />}</MemoryRouter></QueryClientProvider>); }
beforeEach(() => { mocks.apiClient.mockReset(); mocks.apiClient.mockImplementation(async (path: string) => path.startsWith('/bi/resumen') ? snapshot() : { items: [{ id: 'patient', pacienteId: 'patient', paciente: 'Torres, Lucia', fecha: '2026-10-18T15:00:00Z', estado: 'Pendiente', tipo: 'paciente' }], total: 1, totalPaginas: 1 }); });
afterEach(cleanup);

describe('Panel y reportes esenciales', () => {
  it('muestra en el panel agenda próxima y pendientes clínicos sin gráficos', async () => {
    start(true);
    await screen.findByText('Torres, Lucia');
    expect(screen.getByText('Evoluciones pendientes')).toBeDefined();
    expect(screen.getByText('Historias por abrir')).toBeDefined();
    expect(screen.queryByText('Actividad por día')).toBeNull();
    expect(screen.queryByText('Demanda registrada por día y hora')).toBeNull();
  });
  it('mantiene el panel consultando el día clínico actual', async () => {
    start(true);
    await screen.findByRole('heading', { name: 'Dashboard' });
    await waitFor(() => expect(mocks.apiClient.mock.calls.some(([path]) => path.includes(`desde=${clinicDate()}`))).toBe(true));
  });
  it('muestra reportes accionables y carga el detalle al seleccionar un indicador', async () => {
    start();
    fireEvent.click(await screen.findByRole('button', { name: /Atenciones realizadas/ }));
    await screen.findByText('Torres, Lucia');
    expect(mocks.apiClient).toHaveBeenCalledWith('/bi/detalle?corte=snapshot&metrica=atendidas&pagina=1');
    expect(screen.getByText('Resumen de caja')).toBeDefined();
    expect(screen.queryByText('Actividad por día')).toBeNull();
  });
});
