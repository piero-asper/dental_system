---
tipo: sprint
numero: 7
estado: parcial
prioridad: media
esfuerzo: M
actualizado: 2026-12-12
---

# M7 — Reportes e integraciones

> **Estado: Parcial.** Ya existen BI operativo, reporte/caja financiero y exportación CSV de detalle. Faltan los tres reportes consolidados definidos aquí, auditoría de exportación y los prerrequisitos formalizados de WhatsApp/SUNAT.

## Objetivo

Consolidar reportes operativos y definir los prerrequisitos, sin implementar aún, para WhatsApp y facturación electrónica SUNAT.

## Historias de usuario

- Como **odontólogo**, quiero consultar ingresos, tratamientos más realizados y pacientes inactivos, para tomar decisiones operativas.
- Como **odontólogo**, quiero exportar reportes con el periodo y columnas necesarias, para revisar la información fuera del sistema.
- Como **odontólogo**, quiero conocer los requisitos previos de WhatsApp y SUNAT, para decidir su implementación sin comprometer datos ni operación.

## Qué ya existe y qué falta

| Área | Evidencia verificada | Falta |
| --- | --- | --- |
| BI | `BiService` calcula indicadores de pacientes/citas, tendencias, demanda y exporta CSV de detalle. | Reportes consolidados de ingresos, tratamientos más realizados e inactividad de seis meses. |
| Finanzas | Pagos expone reporte/caja y CSV por periodo. | Unión estable con reportes generales y filtros de exportación requeridos. |
| Inactividad | Pacientes tiene filtro técnico `ultimaAntes`; la UI no lo expone. | Reporte y definición final de seis meses. |
| WhatsApp/SUNAT | No se verificó proveedor, cola, credenciales, API ni entorno tributario. | Solo prerrequisitos; no implementar. |

## Tablas, entidades y migración

| Entidad | Cambio y relación |
| --- | --- |
| Vistas/consultas de reporte | Consultas de solo lectura sobre pagos, presupuestos, `plan_items`, `plan_sesiones`, citas y pacientes; no duplicar importes ni datos clínicos. |
| `exportaciones_reporte` | Nueva auditoría de exportación: tipo, periodo, columnas, hash, fecha y actor. No almacena el CSV completo salvo política aprobada. |
| Integraciones externas | No crear tablas operativas de WhatsApp/SUNAT en este sprint. Puede documentarse una configuración sin secretos para futura evaluación. |

Migración aditiva solo para auditoría de exportaciones si se aprueba. Reversión: retirar la función de exportación/auditoría nueva antes de datos nuevos o conservar eventos después; no tocar pagos/citas/pacientes históricos.

## API y RLS

- Depender de M0 aplicado: todos los reportes y exportaciones usan lista blanca/RLS cerrada; consultas acotan periodo y paginan resultados.
- Ingresos se calculan desde pagos registrados menos reversiones/anulaciones, no desde texto de comprobante.
- Tratamientos más realizados se calculan desde `plan_sesiones` y `evoluciones_clinicas` finalizadas cuando M3 esté disponible; antes de ello el indicador se marca no disponible, no se infiere desde catálogo.
- Paciente inactivo se define como sin cita `ATENDIDA` en seis meses, con fecha de corte explícita.
- Exportación CSV/PDF escapa valores y queda auditada; no incluye anamnesis ni documentos clínicos por defecto.

## Diseño de pantallas

- Reportes ofrece tarjetas de ingresos, tratamientos realizados e inactivos; periodo, definición de métrica, fecha de actualización y enlace a detalle/exportación.
- El dashboard conserva métricas operativas y enlaza a reportes, sin duplicar visualizaciones pesadas.
- Estados vacíos explican si no hay datos o si el indicador depende de un sprint aún no entregado.

## Criterios de aceptación medibles

1. Reporte de ingresos coincide con pagos registrados menos anulaciones/reversiones para un periodo de ensayo.
2. Reporte de tratamientos usa sesiones/evoluciones finalizadas y declara no disponible si la fuente aún no existe.
3. Reporte de inactivos lista pacientes sin atención en seis meses con fecha de corte reproducible.
4. Exportación respeta periodo/columnas, escapa CSV y genera auditoría sin datos clínicos sensibles innecesarios.
5. Segunda cuenta y sesión ausente no pueden consultar ni exportar.
6. WhatsApp y SUNAT no envían mensajes, no emiten comprobantes electrónicos ni almacenan secretos en este sprint.

## Prerrequisitos de integraciones fuera del núcleo

| Integración | Requisitos antes de implementar |
| --- | --- |
| WhatsApp | Proveedor aprobado, consentimiento y retiro verificable del paciente, plantillas aprobadas, identidad remitente, cola/reintentos, trazabilidad de entrega/respuesta, política de retención y prueba de datos mínimos. |
| SUNAT | RUC/régimen confirmados, proveedor/OSE/PSE, certificado/credenciales protegidas, series/correlativos, notas de crédito, contingencia, validación de respuesta y trazabilidad. |

## Dependencias, riesgos y plan de reversión

Depende de M3 para finanzas/planes y M4 para inactividad/agenda. Riesgos: métricas incongruentes, exportación sensible y decisión prematura de proveedor. Mitigar con definiciones visibles, pruebas de conciliación, auditoría y sin integración externa. Revertir reportes/exportaciones a versión previa sin modificar fuentes; no activar WhatsApp/SUNAT hasta cumplir prerrequisitos.

## Entregables

1. Reportes de ingresos, tratamientos más realizados e inactividad, con detalle/exportación auditada.
2. Definiciones de métricas, consultas paginadas y pruebas de conciliación/RLS.
3. Documento de prerrequisitos de WhatsApp y SUNAT sin implementación ni secretos.
