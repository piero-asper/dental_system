---
tipo: sprint
numero: 3
estado: parcial
prioridad: alta
esfuerzo: 3A-L / 3B-M
actualizado: 2026-12-12
---

# M3 — Plan de tratamiento, presupuesto y pagos

> **Estado: Parcial.** Ya existen catálogo de tratamientos, presupuestos con ítems/precios/descuentos, abonos, cartera, recibos internos, anulaciones y caja. Faltan plan clínico por sesiones, presupuesto versionado tras aprobación y la integración por pestañas de ficha.

M3 se ejecuta en dos partes consecutivas. Ambas conservan presupuestos, pagos y recibos existentes; ningún flujo borra evidencia financiera.

## Qué ya existe y qué falta

| Área | Evidencia verificada | Falta |
| --- | --- | --- |
| Catálogo/presupuesto | Existen `Tratamiento`, `Presupuesto` y `PresupuestoItem`; los ítems admiten pieza, precio acordado y descuento. Solo se edita borrador. | Plan clínico, sesiones y versión tras aprobación. |
| Deuda/abonos | Cartera calcula saldo; pagos sobre presupuesto aceptado/finalizado admiten abonos y rechazan sobrepago. | Aprobación registrada, Yape/Plin, caja diaria y auditoría consolidada. |
| Anulación | Hay estado, motivo, fecha, actor y reversión de caja; no borra pago. | Consulta financiera transversal: **No verificado**. |
| SUNAT | Se genera recibo interno `REC-...`; existe enum `FACTURA`. | Integración tributaria fuera del núcleo. |

## Parte 3A — Plan, sesiones y presupuesto versionado (L)

### Objetivo

Crear plan por paciente, ejecutar procedimientos por sesiones vinculadas a evolución y aprobar/versionar presupuestos sin reescribir acuerdos previos.

### Historias de usuario

- Como **odontólogo**, quiero crear un plan con procedimientos por pieza, prioridad y estado, para ordenar la atención.
- Como **odontólogo**, quiero registrar sesiones vinculadas a cita y evolución, para documentar tratamientos de varias visitas.
- Como **odontólogo**, quiero aprobar un presupuesto con fecha y crear versión nueva ante cambios, para conservar el acuerdo original.

### Tablas, entidades y migración

| Entidad | Cambio y relación |
| --- | --- |
| `planes_tratamiento` | Nueva cabecera N:1 con `pacientes`: resumen, prioridad, estado y fechas. |
| `plan_items` | N:1 con plan y N:1 con `tratamientos`; pieza FDI, prioridad y estado `PENDIENTE`, `EN_CURSO`, `COMPLETADO`, `CANCELADO`. |
| `plan_sesiones` | N:1 con `plan_items`, referencia opcional única a `citas` y `evoluciones_clinicas`. |
| `presupuestos` / `presupuesto_items` | Conservar datos; añadir versión, origen, aprobación y motivo de nueva versión. |

Migración aditiva: conservar precios, descuentos y estados actuales. Cita/evolución existente permanece sin sesión sin evidencia de vínculo. Reversión: antes de datos nuevos, retirar solo aditivos; después, volver a aplicación previa y conservar planes/versiones. Respaldo solo ante corrupción.

### API y RLS

- Aplicar la lista blanca y RLS cerrada de M0 a planes, ítems, sesiones y versiones; el estado actual no las tiene cerradas por usuario.
- Rutas separadas de plan, sesión, aprobación y nueva versión.
- Presupuesto aceptado no se edita; una modificación crea versión hija con motivo/origen.
- Sesión valida paciente común y evolución finalizada.

### Cambios de diseño

- Pestaña **Plan** con prioridad, estados, piezas, sesiones y enlaces a cita/evolución.
- Presupuesto con versión, aprobación y acción «Crear nueva versión» tras aceptación.

### Criterios de aceptación medibles

1. Un plan admite procedimiento por pieza, prioridad y los cuatro estados solicitados.
2. Una sesión solo enlaza cita/evolución del mismo paciente; evolución no finalizada recibe `400`.
3. Un presupuesto aceptado no se edita por API/UI; modificación crea versión con origen, motivo y fecha.
4. Segunda cuenta y sesión ausente no acceden a planes, sesiones ni versiones por API/RLS.

### Entregables

1. Planes, ítems y sesiones vinculados a cita/evolución.
2. Aprobación y versionado inmutable de presupuestos.
3. Pestaña Plan y pruebas de vínculo, versión y RLS.

## Parte 3B — Pagos, anulación, métodos y caja diaria (M)

### Objetivo

Completar abonos, métodos de pago, anulación auditada y caja diaria sobre presupuestos aprobados en 3A.

### Historias de usuario

- Como **odontólogo**, quiero registrar abonos y saldo, para controlar la deuda.
- Como **odontólogo**, quiero anular un pago con motivo sin borrar registros, para corregir un cobro.
- Como **odontólogo**, quiero abrir, cerrar y cuadrar caja diaria, para detectar diferencias.

### Tablas, entidades y migración

| Entidad | Cambio y relación |
| --- | --- |
| `pagos`, `comprobantes`, `caja_movimientos` | Conservar importes/anulación/recibos; añadir métodos `YAPE` y `PLIN`. |
| `cajas_diarias` / `cierres_caja` | Nuevas: apertura, esperado, arqueo, diferencia, cierre/reapertura auditada. |
| `auditoria_financiera` | Nueva: aprobación/versionado, pago, anulación, apertura/cierre; no sustituye caja. |

`OTRO` no se reclasifica porque su significado histórico es **No verificado**. Crear caja inicial solo tras conciliación. Reversión: retirar aditivos solo antes de datos nuevos; después, conservar pagos/cierres y volver a aplicación previa. Nunca borrar recibos/movimientos.

### API y RLS

- Aplicar la lista blanca/RLS cerrada de M0 a pagos, caja y auditoría financiera; el estado actual no las tiene cerradas por usuario.
- Pago bloquea presupuesto, recalcula saldo y rechaza sobrepago; UI advierte antes de enviar.
- Cierre calcula esperado desde movimientos; arqueo, diferencia y motivo se guardan juntos. Reapertura exige auditoría.
- Solo recibo interno; SUNAT requiere proveedor/OSE, certificado, series, contingencia y trazabilidad antes de implementar.

### Cambios de diseño

- Pestaña **Pagos** con abonado, saldo, recibos y anulaciones.
- Header/listado muestran saldo derivado, no deuda duplicada.
- Caja muestra apertura, ingresos, egresos/reversiones, esperado, arqueo, diferencia y cierre.

### Criterios de aceptación medibles

1. API rechaza sobrepago y UI advierte antes de registrar.
2. Pago crea recibo correlativo, ingreso de caja y auditoría; anulación exige motivo y crea reversión sin borrar filas.
3. Efectivo, Yape, Plin, tarjeta y transferencia están disponibles; valores históricos permanecen sin pérdida.
4. Con presupuesto aceptado y dos abonos, header/listado/Pagos muestran el mismo saldo `total - pagos REGISTRADOS`.
5. Cierre diario cuadra esperado con movimientos, registra arqueo/diferencia y bloquea cambios hasta reapertura auditada.
6. Segunda cuenta y sesión ausente no acceden a pagos, caja ni auditoría financiera por API/RLS.

### Entregables

1. Pagos con Yape/Plin, recibo interno y anulación auditada.
2. Apertura, arqueo, cierre/reapertura y diferencia de caja.
3. Pestaña Pagos, saldo en ficha/listado y pruebas financieras/RLS.

## Dependencias, riesgos y plan de reversión

3A depende de M0, M1 y M2 aplicados. 3B depende de 3A. Riesgos: doble cobro, desbalance por anulación, cambio histórico de precio y cierre prematuro. Mitigar con idempotencia existente, transacciones, bloqueo optimista, auditoría y conciliación. Cada parte revierte aplicación/políticas sin borrar filas nuevas; usar respaldo solo ante corrupción.
