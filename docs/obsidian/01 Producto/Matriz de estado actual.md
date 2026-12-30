---
tipo: inventario
estado: activo
actualizado: 2026-12-30
---

# Matriz de estado actual

Fuente técnica: [[../DOCUMENTACION|DOCUMENTACION.md]]. Esta matriz resume evidencia verificada en código y base de datos; no certifica aceptación clínica manual.

| Funcionalidad | Estado | Evidencia verificada | Qué falta / mejora vinculada |
| --- | --- | --- | --- |
| Autenticación | Fase 1 verificada | La API y las políticas RLS de las 18 tablas de dominio autorizan únicamente la cuenta confirmada que figura en la lista blanca. La cuenta anterior se conserva en Supabase Auth sin acceso a los datos. | Antes de publicar, validar el entorno remoto. Ver [[M0 - Seguridad y acceso único]]. |
| Pacientes | Parcial | Listado, búsqueda, alta, edición y ficha con nombres, apellidos y teléfono. | Fecha de nacimiento opcional/edad calculada, ficha por pestañas, alertas y filtros de seguimiento en [[Sprints/M1 - Ficha del paciente y anamnesis]]. |
| Citas y agenda | Parcial | Reserva, reprogramación, cancelación, estados básicos, disponibilidad, bloques y prevención de cruces. | Calendario mensual, sala/atención, lista de espera, duración y panel del día en [[Sprints/M4 - Agenda, estados y panel del día]]. |
| Historias clínicas | Parcial | Historia única, antecedentes libres, auditoría y rutas protegidas. | Anamnesis estructurada, alertas y ficha integrada en [[Sprints/M1 - Ficha del paciente y anamnesis]]. |
| Odontograma y evoluciones | Parcial | FDI permanente/temporal, caras, estados, auditoría, borrador/finalizada y vínculo opcional a cita. | Inmutabilidad de finalizadas, adendas, material y detalle pieza/cara en [[Sprints/M2 - Odontograma y evolución clínica]]. |
| Tratamientos y presupuestos | Parcial | Catálogo, presupuestos, ítems, precios históricos, descuentos y estados. | Plan por paciente, sesiones y versión tras aprobación en [[Sprints/M3 - Plan de tratamiento, presupuesto y pagos]]. |
| Pagos, caja y comprobantes | Parcial | Abonos, cartera, recibo interno, anulación y movimientos de caja. | Métodos completos, apertura/cierre/arqueo y pestaña de ficha en [[Sprints/M3 - Plan de tratamiento, presupuesto y pagos]]. |
| Inventario | Parcial | Insumos, stock actual/mínimo, entradas, salidas, ajustes y kardex. | Lotes, vencimiento, FEFO, receta y consumo clínico en [[Sprints/M5 - Inventario por lote y consumo]]. |
| Panel y BI | Parcial | Resumen, detalle y exportación CSV; dashboard y reportes existentes. | Panel de pacientes de hoy, búsqueda global y componentes visuales comunes en [[Sprints/M4 - Agenda, estados y panel del día]]. |
| Reportes | Parcial | BI operativo y reporte/caja financiero con CSV. | Ingresos consolidados, tratamientos más realizados, inactividad y auditoría de exportación en [[Sprints/M7 - Reportes e integraciones]]. |
| Imágenes, documentos y recetas | Pendiente | No se verificaron tablas, bucket privado, rutas ni generador PDF. | Implementación en [[Sprints/M6 - Imágenes, consentimientos, recetas y auditoría]]. |

## Reglas de lectura

- **Parcial**: existe código y pantalla o API, pero no cumple aún el alcance del producto actual.
- **Pendiente**: no se verificó una implementación en el código actual.
- El aislamiento de la segunda cuenta se ensayó en prueba. La aceptación clínica completa y la publicación remota siguen pendientes.
