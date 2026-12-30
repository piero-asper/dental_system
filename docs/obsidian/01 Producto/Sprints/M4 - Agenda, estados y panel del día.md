---
tipo: sprint
numero: 4
estado: parcial
prioridad: alta
esfuerzo: 4A-L / 4B-M
actualizado: 2026-12-12
---

# M4 — Agenda, estados y panel del día

> **Estado: Parcial.** Ya existe agenda única diaria/semanal, reserva, reprogramación, prevención de cruces, estados básicos y dashboard/reportes con indicadores. Faltan vista mensual, estados de sala/atención, lista de espera, panel de pacientes de hoy y búsqueda global `Ctrl+K`.

M4 se ejecuta en dos partes. Ambas mantienen agenda única y conservan citas/eventos existentes.

## Qué ya existe y qué falta

| Área | Evidencia verificada | Falta |
| --- | --- | --- |
| Agenda | `Cita` valida cruces, permite intervalos contiguos y no usa recursos adicionales. | Vista mes, lista de espera y duración. |
| Estados | Existen programada, confirmada, atendida, cancelada y no asistió. | En sala, en atención, timestamps y matriz completa. |
| Calendario | Existe `AgendaCalendario`; API consulta hasta siete días. | Contrato/visualización mensual: **No verificado**. |
| Dashboard | Muestra próximas citas y «Accesos rápidos». | Panel de hoy y vacíos compactos. |
| Búsqueda global | No se verificó componente, endpoint ni atajo. | Implementación completa. |

## Parte 4A — Agenda, calendario, transiciones y lista de espera (L)

### Objetivo

Completar agenda única con día/semana/mes, estados clínicos, duración, alertas, reprogramación y lista de espera.

### Historias de usuario

- Como **odontólogo**, quiero ver agenda única por día, semana y mes, para organizar la atención.
- Como **odontólogo**, quiero mover cita por estados válidos, para conocer su situación.
- Como **odontólogo**, quiero reprogramar y promover espera, para aprovechar horarios libres.
- Como **odontólogo**, quiero ver alerta médica y duración prevista, para preparar la atención.

### Tablas, entidades y migración

| Entidad | Cambio y relación |
| --- | --- |
| `citas` | Añadir `EN_SALA_ESPERA`, `EN_ATENCION`, duración y timestamps; conservar estados/fechas actuales. |
| `cita_eventos` | Conservar auditoría y registrar transición/reprogramación. |
| `lista_espera_citas` | Nueva: paciente, motivo, duración, disponibilidad, estado y propuesta. |
| `tratamientos` / `plan_items` | Duración estimada opcional para proponer fin. |

Migración aditiva: timestamps históricos solo se llenan con evidencia; de otro modo nulos. Reversión: retirar aditivos antes de datos nuevos; después, volver a interfaz previa y conservar citas/eventos/lista. No borrar eventos.

### API y RLS

- Aplicar la lista blanca/RLS cerrada de M0 a agenda, eventos y espera; el estado actual no las tiene cerradas por usuario.
- Matriz: `PROGRAMADA → CONFIRMADA/CANCELADA/NO_ASISTIO`; `CONFIRMADA → EN_SALA_ESPERA/CANCELADA/NO_ASISTIO`; `EN_SALA_ESPERA → EN_ATENCION/CANCELADA`; `EN_ATENCION → ATENDIDA/CANCELADA`; finales no retroceden.
- Duración deriva de plan/tratamiento o se valida manualmente. La alerta de M1 no copia diagnóstico.

### Cambios de diseño

- Agenda única día/semana/mes; bloques con color, texto y etiqueta accesible.
- Detalle de cita con alerta, duración, línea de estado y transiciones disponibles.

### Criterios de aceptación medibles

1. Día, semana y mes muestran una sola agenda y no permiten cruces activos.
2. Cada transición de la matriz registra evento/timestamp; transición inválida devuelve `400`.
3. Reprogramación conserva historial, valida cruce y convierte espera en cita.
4. Cita con plan usa duración estimada; sin plan permite duración manual válida.
5. Badge de alerta aparece sin revelar datos fuera de la cita.
6. Segunda cuenta/sesión ausente no acceden a agenda, eventos ni espera por API/RLS.

### Entregables

1. Estados/timestamps, vistas de calendario y lista de espera.
2. Duración, reprogramación y alertas en cita.
3. Pruebas de transición, cruces, privacidad, RLS y accesibilidad.

## Parte 4B — Panel del día y búsqueda global (M)

### Objetivo

Reemplazar accesos redundantes por pacientes del día y agregar búsqueda global por nombre, DNI o teléfono.

### Historias de usuario

- Como **odontólogo**, quiero ver pacientes de hoy en espera, en atención y atendidos, para priorizar el turno.
- Como **odontólogo**, quiero buscar con `Ctrl+K`, para abrir rápido ficha o cita.

### Tablas, entidades y migración

No crea tablas obligatorias; reutiliza `citas`, `pacientes` y eventos de 4A. Historial de búsqueda/retención: **No verificado** y fuera de esta parte. No hay migración; se revierte volviendo a dashboard/header previos sin tocar datos.

### API y RLS

- Panel filtra citas por fecha clínica y estados de 4A.
- Búsqueda retorna coincidencias mínimas por nombre, DNI/teléfono; sin anamnesis, documentos ni imágenes.
- Aplicar lista blanca/RLS cerrada de M0 y no usar caché pública.

### Cambios de diseño

- Dashboard reemplaza «Accesos rápidos» por «Pacientes de hoy» y vacíos compactos.
- Header incorpora diálogo `Ctrl+K`, teclado y resultados agrupados.

### Criterios de aceptación medibles

1. Dashboard separa pacientes en espera, en atención y atendidos; no muestra «Accesos rápidos».
2. `Ctrl+K` busca nombre, DNI/teléfono y abre resultado con teclado.
3. Resultado no contiene anamnesis, documentos, imágenes ni detalle clínico.
4. Segunda cuenta/sesión ausente recibe denegación en panel/búsqueda por API/RLS.

### Entregables

1. Panel Pacientes de hoy, vacíos compactos y pruebas de estado.
2. Búsqueda `Ctrl+K`, endpoint mínimo y pruebas de privacidad.

## Dependencias, riesgos y plan de reversión

4A depende de M0, M1 y 3A aplicados. 4B depende de 4A. Riesgos: transición errónea, conflicto, búsqueda sensible y carga mensual. Mitigar con eventos, restricciones, consultas paginadas y teclado. Cada parte revierte a interfaz/API previa sin borrar citas, eventos ni espera; respaldo solo ante corrupción.
