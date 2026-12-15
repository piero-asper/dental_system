---
tipo: sprint
numero: 1
estado: planificado
prioridad: alta
esfuerzo: L
actualizado: 2026-12-12
---

# M1 — Ficha del paciente y anamnesis

> **Estado: Planificado.** Ya existen detalle de paciente, historia clínica con campos libres, odontograma, evoluciones, presupuestos, pagos y caja en módulos separados. No existe una ficha por pestañas, anamnesis estructurada, alerta médica ni RLS cerrada por lista blanca.

## Objetivo

Crear una ficha única de paciente con datos administrativos, anamnesis estructurada y alertas médicas visibles antes de la atención. La ficha unifica la navegación sin duplicar módulos clínicos y financieros que ya existen por separado.

## Estado verificado y pestañas de la ficha

Hoy existe una página de detalle en `/pacientes/:id` y un módulo independiente de historias clínicas con pestañas **Antecedentes**, **Evoluciones**, **Odontograma** y **Auditoría**. No existe aún una ficha única con las ocho pestañas siguientes.

| Pestaña | Estado actual verificado | Resultado de M1 |
| --- | --- | --- |
| Datos | Hay detalle/formulario de paciente, pero solo muestra datos básicos y no es una pestaña unificada. | **Implementada**: datos administrativos completos y resumen de atención. |
| Anamnesis | Hay campos libres `antecedentesMedicos`, `alergias`, `medicamentos`, `observaciones` y banderas de revisión dentro de Historia clínica. | **Implementada**: captura estructurada, migración legada y alertas. |
| Odontograma | Existe en el módulo de historias con FDI y dentición temporal, pero no dentro de la ficha. | Pestaña de transición con enlace seguro al módulo existente; integración funcional completa en M2. |
| Plan | Existen presupuestos en Tratamientos, sin pestaña de ficha. | Pestaña de transición con enlace seguro y texto «Integración completa en M3». |
| Evoluciones | Existen dentro del módulo de historias, sin pestaña de ficha. | Pestaña de transición con enlace seguro y texto «Integración completa en M2». |
| Pagos | Existe módulo de pagos/caja, sin pestaña de ficha. | Pestaña de transición con enlace seguro al resumen del paciente y texto «Integración completa en M3». El contrato exacto de saldo por paciente en esta pantalla: **No verificado**. |
| Imágenes | No se verificaron tablas, rutas ni componentes clínicos de imágenes. | Pestaña vacía «Próximamente · M6», sin carga de archivos. |
| Documentos | No se verificaron tablas, rutas ni componentes de documentos clínicos. | Pestaña vacía «Próximamente · M6», sin carga de archivos. |

La auditoría actual permanece como trazabilidad técnica restringida y no se incluye como una de las ocho pestañas de atención.

## Historias de usuario

- Como **odontólogo**, quiero consultar los datos y alertas de un paciente en una sola ficha, para preparar la atención sin alternar entre pantallas.
- Como **odontólogo**, quiero registrar alergias, enfermedades, medicamentos y embarazo con severidad, para tomar decisiones clínicas con información estructurada.
- Como **odontólogo**, quiero conservar los antecedentes escritos anteriormente mientras los clasifico, para no perder evidencia clínica.
- Como **odontólogo**, quiero ver una alerta médica en ficha, listado y cita, para identificar riesgos antes de iniciar una atención.
- Como **odontólogo**, quiero registrar fecha de nacimiento opcional y consultar la edad calculada, para tener un dato clínico útil sin ampliar el formulario administrativo.
- Como **odontólogo**, quiero que todo cambio sensible quede auditado, para disponer de respaldo histórico.

## Anamnesis estructurada

### Entidades propuestas

| Entidad | Campos y relación propuesta |
| --- | --- |
| `catalogos_anamnesis` | `id`, `categoria` (`ALERGIA`, `ENFERMEDAD`, `MEDICAMENTO`), `codigo`, `nombre`, `activo`, fechas. Catálogo común de la clínica. Semillas: alergias **penicilina**, **látex**, **anestésicos**; enfermedades **hipertensión**, **diabetes**, **anticoagulantes**. La lista clínica final debe validarse antes de producción. |
| `anamnesis_items` | `id`, `historiaClinicaId`, `catalogoId` opcional para entrada libre, `categoria`, `textoLibre` opcional, `severidad` (`ALTA`, `MEDIA`, `BAJA`, `NO_APLICA`), `activo`, `observaciones`, `origen` (`MANUAL`, `LEGADO`), autor y fechas. Muchos ítems pertenecen a una historia; un ítem puede referir un catálogo. |
| `anamnesis_embarazo` | `historiaClinicaId` único, `estado` (`SI`, `NO`, `DESCONOCE`, `NO_APLICA`), `semanasGestacion` opcional, observación, autor y fechas. No se infiere embarazo por edad, sexo ni texto. |
| `auditoria_historias_clinicas` | Ya existe. Se amplía para registrar creación, edición, clasificación, activación y desactivación de anamnesis, sin eliminar su trazabilidad actual de historia, evolución y odontograma. |

Estas tres entidades de anamnesis no existen hoy en `schema.prisma`; son diseño propuesto. `HistoriaClinica` actual se relaciona 1:1 con `Paciente` y conserva los campos libres durante la transición.

### Reglas clínicas y migración de campos libres

- Alergias y enfermedades requieren severidad. Medicamentos pueden usar `NO_APLICA` solo si se aprueba esa regla clínica.
- Se permiten varios ítems activos por categoría; no se duplica un mismo catálogo activo sin confirmación.
- Embarazo puede declararse como «desconoce» y no se fuerza una respuesta.
- La migración es aditiva: no borra ni renombra `antecedentesMedicos`, `alergias`, `medicamentos` u `observaciones`.
- Cada historia con texto anterior obtiene una importación `LEGADO` que conserva el contenido completo y fecha de migración. Solo equivalencias exactas aprobadas se convierten automáticamente a un catálogo; el resto se mantiene como texto libre pendiente de clasificación. Nunca se inventa severidad.
- La ficha muestra claramente el contenido legado hasta que se confirme, clasifique o marque como no vigente. Todo cambio conserva auditoría.

### Reversión de migración legada

1. Respaldar y restaurar una copia de ensayo antes de crear tablas nuevas.
2. Si falla M1 (tablas nuevas), revertir la migración aditiva solo si aún no contiene registros; los campos libres originales permanecen intactos.
3. Si falla M2 (importación), desactivar los ítems `LEGADO` del lote de migración y restaurar la versión previa de la aplicación; no se elimina ni modifica el texto original.
4. Si se detecta pérdida o corrupción, restaurar el respaldo previo a M2 y revisar el lote antes de repetirlo.

## Alertas médicas

La alerta se calcula desde ítems activos de alergia/enfermedad de severidad alta o media y del estado de embarazo conforme a la regla clínica aprobada. No se crea una segunda fuente de verdad de alertas.

- **Ficha:** badge visible junto a nombre, código, edad calculada y estado del paciente; al abrirlo muestra las alertas activas necesarias para la atención.
- **Listado de pacientes:** badge de alerta por fila, accesible también por texto y no solo color; el detalle se consulta al abrir la ficha.
- **Cita:** badge visible antes de iniciar o atender; el detalle se consulta desde la ficha/cita.
- Los badges no se colocan en URL, búsqueda global, notificaciones no cifradas, registros de errores ni exportaciones no requeridas.

## Tablas y relaciones afectadas

| Entidad actual o propuesta | Cambio o relación |
| --- | --- |
| `pacientes` | M1 conserva nombres, apellidos y teléfono, y añade solo `fechaNacimiento` opcional al DTO/formulario. La edad se calcula en consulta/UI, nunca se persiste. Documento, correo, dirección y contacto de emergencia no se exponen. |
| `historias_clinicas` | Mantiene la relación 1:1 con `pacientes`; tendrá 1:N `anamnesis_items` y 1:1 `anamnesis_embarazo`. Los campos libres se conservan por compatibilidad. |
| `catalogos_anamnesis` | 1:N con `anamnesis_items`; términos activos administrados por el odontólogo. |
| `anamnesis_items` | N:1 con `historias_clinicas` y N:1 opcional con `catalogos_anamnesis`. |
| `anamnesis_embarazo` | 1:1 con `historias_clinicas`. |
| `auditoria_historias_clinicas` | Registra las modificaciones sensibles nuevas junto con su actor y fecha. |
| `citas` | Consulta la alerta derivada, sin copiar el diagnóstico en la cita. |
| `presupuestos`, `pagos` | No se modifican en este sprint; se usan después para saldo pendiente. La consulta conjunta requerida por el listado no está verificada en el código actual. |

No se verificaron entidades de imágenes, documentos, asignación clínica ni saldo integrado en el listado; no se asumen para esta entrega.

## API, RLS y auditoría

- Depender de M0 antes de desplegar: la lista blanca, guard JWT y políticas RLS cerradas aún no existen en producción. Todo endpoint nuevo exige el mismo usuario autorizado; sin sesión responde `401` y otra cuenta autenticada recibe `403` cuando M0 esté aplicado.
- Separar contratos de listado y detalle: el listado entrega solo las columnas necesarias; la ficha entrega anamnesis únicamente al usuario autorizado. No ampliar el `select` general sin necesidad.
- Agregar contratos para crear, editar, activar y desactivar ítems de anamnesis y embarazo. Cada mutación exige control de versión, `authUserId` resuelto por servidor y auditoría.
- RLS para tablas nuevas aplica `FOR ALL` con la misma función de lista blanca, sin políticas abiertas para `authenticated`.
- `auditoria_historias_clinicas` conserva cambios de datos sensibles; debe registrar entidad, acción, valor anterior/nuevo permitido, autor y fecha. No registrar secretos ni duplicar datos sensibles innecesariamente en logs técnicos.

## Diseño de pantallas

### Ficha unificada

- La ruta actual `/pacientes/:id` se convierte en la ficha. Su header muestra nombre, código, edad calculada cuando exista fecha de nacimiento, teléfono, estado y badge de alerta; no muestra DNI.
- Debajo se muestran las ocho pestañas en el orden indicado. Datos y Anamnesis son operativas en este sprint; las demás respetan los estados de transición o «Próximamente» definidos arriba.
- Anamnesis agrupa alergias, enfermedades, medicamentos y embarazo; ofrece selección de catálogo, entrada libre controlada, severidad, estado activo y contenido legado pendiente de clasificación.
- Mantener la retícula única: `max-width: 1280px`, padding común, separación `20px`, paneles `16px` y controles `46px`. No crear un modal clínico paralelo para la ficha.

### Listado de pacientes

Columnas nuevas: edad calculada, última visita, próxima cita, saldo pendiente y badge de alerta, además de paciente, contacto y estado. Las consultas individuales de última/próxima cita existen en el resumen actual de paciente, pero no se verificó su incorporación eficiente al listado paginado. El saldo pendiente integrado tampoco está verificado en ese listado; ambos requieren contrato e índices antes de implementarse.

Filtros nuevos: **con deuda** y **sin visita en 6 meses**, junto a texto, estado y orden existentes. El backend ya declara `ultimaAntes` como filtro de seguimiento; su exposición y uso en la interfaz de pacientes requieren implementación. El filtro de asignación clínica no forma parte de este sprint.

## Criterios de aceptación medibles

1. La ficha presenta exactamente ocho pestañas en el orden solicitado; Datos y Anamnesis son operativas, Imágenes y Documentos muestran «Próximamente · M6», y las pestañas de módulos existentes no duplican su lógica.
2. El odontólogo autorizado puede registrar penicilina, látex, anestésicos, hipertensión, diabetes, anticoagulantes, medicamentos y embarazo; alergias/enfermedades sin severidad se rechazan con `400`.
3. El 100 % de historias que contienen `antecedentesMedicos`, `alergias` o `medicamentos` conserva el texto original tras M2, con evento de auditoría de importación; ningún valor ambiguo recibe clasificación automática.
4. Una alerta activa aparece en ficha, listado y cita; contiene texto accesible y no se filtra en URL, búsqueda global ni logs de error.
5. Con JWT autorizado se pueden leer y modificar anamnesis según contrato; con JWT de segunda cuenta, API devuelve `403` y RLS niega/retorna cero filas; sin JWT, API devuelve `401` y RLS no permite operación.
6. Cada creación, edición, activación, desactivación o importación de anamnesis genera auditoría con entidad, acción, autor y fecha; las auditorías clínicas y de pagos previas siguen intactas.
7. El listado paginado muestra edad calculada, última visita, próxima cita, saldo pendiente y badge de alerta; aplica filtros con deuda y sin visita en seis meses sin perder paginación. No existe columna `edad` en el esquema.
8. Una fecha de nacimiento futura y un conflicto de versión son rechazados con `400` o `409` sin modificar datos.
9. Las pruebas existentes de pacientes e historias siguen pasando; se agregan pruebas de migración legada, cálculo de edad, alerta en tres superficies, RLS/API de segunda cuenta y auditoría de modificación.
10. Ficha y listado respetan la retícula común en escritorio y móvil sin desbordar ni exponer datos sensibles mediante tooltip, caché o estado vacío.

## Dependencias, riesgos y plan de reversión

### Dependencias

- M0 aplicado y comprobado en el proyecto de prueba: lista blanca de usuario único, guard JWT reforzado, RLS cerrada y pruebas de segunda cuenta/sin sesión. En el estado actual, M0 sigue parcial y esta dependencia no está satisfecha.
- Catálogos y reglas de severidad validados por el odontólogo antes de cargar datos reales.
- Respaldo restaurable y ensayo de migración legada antes de producción.

### Riesgos y reversión

| Riesgo | Mitigación | Reversión |
| --- | --- | --- |
| Texto legado clasificado incorrectamente | Solo equivalencias exactas aprobadas; lo ambiguo permanece como texto libre. | Desactivar el lote `LEGADO`, volver a la aplicación anterior y conservar todos los campos originales. |
| RLS bloquea la anamnesis del usuario válido | Pruebas con JWT autorizado, segunda cuenta y sin sesión antes del despliegue. | Restaurar las políticas versionadas de M0 y la versión previa de la aplicación; no borrar registros nuevos. |
| Badge revela información fuera de contexto | No incluir diagnóstico en listados ni URLs; pruebas de payload, DOM y logs. | Deshabilitar temporalmente el badge, mantener la anamnesis y publicar corrección de contrato/UI. |
| Consulta de columnas nuevas degrada el listado | Diseñar consulta paginada e índices antes de activarla. | Ocultar las columnas/filtros afectados mediante bandera de funcionalidad y volver a la consulta actual. |
| Integración de pestañas rompe rutas existentes | Conservar enlaces y probar rutas directas durante transición. | Restaurar el detalle actual y mantener la ficha nueva desactivada hasta corregir. |

## Entregables

1. Ficha de paciente con ocho pestañas, header clínico y estados de integración/próximamente.
2. Formulario y contratos de Datos con fecha de nacimiento opcional y edad calculada.
3. Tablas, migración reversible, catálogos y formularios de anamnesis estructurada y embarazo.
4. Migración legada auditable que preserve todos los campos libres actuales.
5. Badges de alerta en ficha, listado y cita.
6. Endpoints, RLS de lista blanca y auditoría de modificaciones sensibles.
7. Listado con nuevas columnas/filtros, contratos paginados e índices necesarios.
8. Pruebas de API, RLS, interfaz, migración, auditoría y regresión.
