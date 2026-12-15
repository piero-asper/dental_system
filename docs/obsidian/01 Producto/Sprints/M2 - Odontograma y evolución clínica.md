---
tipo: sprint
numero: 2
estado: parcial
prioridad: alta
esfuerzo: L
actualizado: 2026-12-12
---

# M2 — Odontograma y evolución clínica

> **Estado: Parcial.** Ya existen odontograma FDI permanente/temporal, estados por cara, auditoría, evoluciones con cita y estados `BORRADOR`/`FINALIZADA`. Falta bloquear de forma inmutable las evoluciones finalizadas, crear adendas y registrar detalle por pieza/cara/material.

## Objetivo

Consolidar el odontograma y la evolución clínica como registro trazable de atención: hallazgos por pieza/cara, cambios comparables por fecha, evolución vinculada a cita y piezas tratadas, cierre no editable y correcciones mediante adenda.

## Estado actual verificado

| Área | Evidencia en código | Estado |
| --- | --- | --- |
| FDI permanente | `Odontograma.tsx` muestra 32 piezas permanentes: 11–48. | Existe. |
| FDI temporal | El mismo componente muestra 20 piezas temporales: 51–85, y permite vista mixta. | Existe. |
| Piezas y caras | `OdontogramaPieza` guarda pieza, superficie y estado; el DTO permite `GENERAL`, mesial, distal, vestibular, lingual, palatina, oclusal e incisal. La API valida que la cara corresponda anatómicamente a la pieza. | Existe. |
| Estados actuales | La API acepta `SANO`, `CARIES`, `RESTAURADO`, `AUSENTE`, `FRACTURADO`, `ENDODONCIA`, `CORONA`, `IMPLANTE` y `EXTRACCION_INDICADA`. | Existe; requiere estandarización de nombres, transiciones y uso clínico. |
| Integridad odontograma | Hay unicidad por historia/pieza/cara, validación FDI y reglas para evitar ausencia por cara y contradicciones de estado general. | Existe. |
| Historial por pieza | La interfaz consulta auditoría filtrada por pieza y muestra fecha, cara, estado anterior y nuevo. Los triggers auditan `INSERT`/`UPDATE` y evitan borrar odontograma y auditoría. | Existe; no hay comparación visual entre dos fechas ni una línea de tiempo clínica consolidada. |
| Evolución | `EvolucionClinica` ya tiene diagnóstico, procedimiento, observaciones, fecha, `citaId`, piezas FDI, estado `BORRADOR`/`FINALIZADA` y motivo de corrección. | Existe; no guarda caras ni material usado. |
| Vínculo con cita | API y trigger validan que la cita vinculada pertenezca al mismo paciente. | Existe. |
| Corrección de finalizada | Código actual exige motivo de corrección y no permite volver a borrador, pero actualiza el registro finalizado original. | Incompleto: no cumple la futura regla de inmutabilidad/adenda. |
| Firma avanzada | No se verificaron certificado, biometría, proveedor de firma ni evidencia criptográfica. | No existe / No verificado. |

## Historias de usuario

- Como **odontólogo**, quiero registrar el estado de cada pieza y cara con la notación FDI, para reflejar el diagnóstico odontológico de forma precisa.
- Como **odontólogo**, quiero comparar el odontograma de dos fechas, para identificar cambios y tratamientos realizados.
- Como **odontólogo**, quiero documentar una evolución por cita con diagnóstico, procedimiento, piezas, caras, material y observaciones, para tener continuidad clínica.
- Como **odontólogo**, quiero cerrar una evolución con mi usuario y fecha/hora, para confirmarla como registro clínico final.
- Como **odontólogo**, quiero corregir una evolución finalizada mediante una adenda, para mantener intacto el original y explicar el cambio.
- Como **odontólogo**, quiero actualizar opcionalmente el estado de una pieza al finalizar una evolución, para mantener coherentes la atención y el odontograma.

## Estandarización del odontograma

### Catálogo de estados

| Código de almacenamiento | Etiqueta visible estándar | Alcance propuesto |
| --- | --- | --- |
| `SANO` | Sano | Pieza o cara sin hallazgo activo. |
| `CARIES` | Caries | Pieza o cara con lesión cariosa. |
| `RESTAURADO` | Obturación / restauración | Conserva el código actual para no migrar registros existentes; la etiqueta visible se unifica. |
| `CORONA` | Corona | Restauración protésica fija de pieza completa. |
| `AUSENTE` | Ausente | Solo en `GENERAL`; representa ausencia de la pieza. |
| `ENDODONCIA` | Endodoncia | Tratamiento endodóntico registrado en la pieza. |
| `IMPLANTE` | Implante | Reemplazo implantosoportado registrado en la pieza. |
| `FRACTURADO` | Fractura | Estado actualmente admitido; se mantiene como hallazgo clínico. |
| `EXTRACCION_INDICADA` | Extracción indicada | Estado actualmente admitido; no significa que la extracción ya se realizó. |

No se verificó un catálogo clínico aprobado que exija estados adicionales. Cualquier nuevo estado se incorpora solo tras decisión clínica, migración versionada y actualización de leyenda/API.

### Reglas de transición

Las reglas de transición semántica no existen en el código actual; hoy el DTO acepta cualquier estado del catálogo y el servicio solo evita contradicciones anatómicas. M2 implementa estas reglas:

1. `SANO` puede cambiar a un hallazgo o tratamiento en la pieza/cara correspondiente mediante una evolución o actualización clínica documentada.
2. `CARIES` puede cambiar a `RESTAURADO`, `ENDODONCIA`, `CORONA` o `EXTRACCION_INDICADA` solo cuando exista una evolución finalizada que justifique el cambio.
3. `RESTAURADO` puede registrar recurrencia como `CARIES`, o cambiar a `CORONA`, `ENDODONCIA` o `EXTRACCION_INDICADA` con evolución finalizada vinculada.
4. `ENDODONCIA` puede coexistir con `RESTAURADO` o `CORONA` según cara/pieza; la interfaz debe explicar si son hallazgos complementarios, no sobrescribirlos silenciosamente.
5. `AUSENTE` solo puede estar en `GENERAL` y bloquea nuevos hallazgos por cara. Su corrección requiere una adenda clínica y una actualización auditada, no edición silenciosa.
6. `IMPLANTE` se registra en `GENERAL`; no puede coexistir como pieza natural sana/cariada sin una corrección auditada.
7. La regla definitiva de coexistencia entre corona, implante y otras caras debe ser validada por el odontólogo antes de hacerla una restricción de base de datos.

## Historial por pieza y por fecha

El historial actual utiliza `auditoria_historias_clinicas` para mostrar cambios de una pieza con fecha, valor anterior y valor nuevo. M2 conserva esa auditoría inmutable y añade una vista clínica de línea de tiempo:

- Filtro por pieza FDI, cara, rango de fechas y tipo de cambio.
- Comparación de dos fechas seleccionadas: estado inicial, estado final y eventos intermedios por pieza/cara.
- Enlace desde cada cambio a la evolución finalizada o adenda que lo justificó, cuando exista.
- Estado «Sin registros en el periodo» claro; no inferir que una pieza está sana por ausencia de registros.

La relación actual entre auditoría odontográfica y una evolución concreta no está persistida; crear ese enlace es parte de este sprint.

## Evolución clínica por cita

### Campos objetivo

| Campo | Estado actual | Cambio de M2 |
| --- | --- | --- |
| Cita | `citaId` opcional validado contra el paciente. | Mantener; una evolución puede ser sin cita si el odontólogo lo justifica. |
| Diagnóstico y procedimiento | Existen y son obligatorios al finalizar. | Mantener con límites y validación actual. |
| Piezas | Existe arreglo `piezas` FDI. | Migrar gradualmente a detalle por pieza/cara sin perder el arreglo original. |
| Caras | No existe en evolución. | Registrar cara por pieza; `GENERAL` cuando aplique. |
| Material usado | No existe. | Campo de texto clínico opcional, máximo definido en DTO. No se vincula a inventario en este sprint. |
| Observaciones | Existe. | Mantener. |
| Estado | `BORRADOR`/`FINALIZADA` existe. | Mantener y aplicar cierre inmutable. |
| Firma de cierre | No existe. | Guardar confirmación de cierre: `cerradoPorAuthUserId`, `cerradoAt` y confirmación explícita del odontólogo. |

### Cierre, bloqueo y adenda

- Un borrador puede editarse mientras no se finalice.
- Al finalizar, se exigen diagnóstico, procedimiento, al menos una confirmación de cierre y control de versión. Si hay piezas tratadas, cada una debe cumplir FDI/cara válida.
- Una evolución finalizada no puede modificar por API ni UI sus campos clínicos, estado, cita, piezas, caras, material u observaciones.
- La corrección se registra como una **adenda** nueva con fecha, motivo obligatorio, autor, vínculo a la evolución original y contenido de corrección. La evolución original permanece inalterada.
- Cada cierre, adenda y actualización odontográfica genera auditoría inmutable.
- «Firma del odontólogo» en este sprint significa la confirmación autenticada del usuario único y marca de fecha/hora de cierre. No es firma digital avanzada, certificado digital, firma biométrica ni consentimiento firmado; esas capacidades quedan fuera del núcleo inicial.

### Vínculo evolución ↔ cita ↔ odontograma

Al finalizar una evolución con cita y piezas, la interfaz ofrece una acción explícita «Actualizar odontograma». Presenta cada pieza/cara tratada, su estado actual y el estado propuesto; el odontólogo confirma o descarta cada actualización. La evolución conserva el vínculo a la cita y los cambios aprobados guardan la referencia a evolución/adenda para la línea de tiempo. No se actualiza el odontograma de forma automática sin confirmación.

## Tablas, entidades y migración

| Entidad | Cambio y relación |
| --- | --- |
| `historias_clinicas` | Mantiene 1:N con evoluciones y odontograma. |
| `odontograma_piezas` | Mantiene el estado actual por historia/pieza/cara y sus restricciones existentes. Añadir referencia opcional a evolución/adenda que justificó el último cambio, si la migración aprobada no rompe auditoría. |
| `auditoria_historias_clinicas` | Ya registra inserciones/actualizaciones clínicas y es inmutable. Añadir a sus valores auditados el enlace de evolución cuando corresponda; no borrar auditoría previa. |
| `evoluciones_clinicas` | Añadir `materialUsado`, `cerradoPorAuthUserId`, `cerradoAt`, tipo (`EVOLUCION`/`ADENDA`) y referencia opcional `evolucionOrigenId` a sí misma. Conservar `piezas`, `citaId`, estado y campos existentes. |
| `evolucion_piezas` | Nueva tabla: `id`, `evolucionId`, pieza FDI, cara, estado odontográfico propuesto opcional, observación y fechas. N:1 con evolución; permite vincular varias piezas/caras a la misma atención. |

No existen `materialUsado`, cierre firmado, adendas, caras por evolución ni `evolucion_piezas` en el esquema actual. La propuesta debe validarse contra las migraciones reales antes de implementación.

### Migración sin pérdida y reversión

1. Respaldar y restaurar una copia de ensayo; contar evoluciones, piezas y auditorías antes de migrar.
2. Agregar las columnas y `evolucion_piezas` de forma anulable/aditiva. No eliminar `piezas`, `motivoCorreccion`, datos clínicos ni auditorías existentes.
3. Para evoluciones existentes, conservar su estado y piezas. Si se crea detalle hijo desde `piezas`, usar cara `GENERAL`, marcar origen de migración y no inferir estados/materiales/citas ausentes.
4. Las evoluciones finales existentes no se modifican; se consideran registros históricos. El criterio exacto para poblar `cerradoAt`/`cerradoPorAuthUserId` de legado es **No verificado** y no debe inventarse.
5. Antes de activar el bloqueo, verificar conteos, FKs, historial por pieza y apertura de una evolución existente.
6. Reversión: si falla la migración aditiva antes de datos nuevos, ejecutar migración inversa para retirar solo las columnas/tablas nuevas. Si ya hay adendas o detalles, volver a la aplicación anterior, desactivar el nuevo flujo y conservar datos nuevos; restaurar respaldo solo ante corrupción confirmada. Nunca borrar auditoría clínica para revertir una interfaz.

## API, RLS y auditoría

- Depender de M0 aplicado antes de desplegar: la lista blanca, guard JWT y políticas RLS cerradas aún no están en producción. Aplicarlos a `evolucion_piezas`, nuevas columnas y rutas. Sin sesión: `401`; segunda cuenta autenticada: `403`; RLS directa sin acceso.
- Mantener validación de FDI, cara anatómica y pertenencia cita–paciente. Añadir validación de transición y referencia a evolución/adenda desde servidor.
- Separar acciones: crear borrador, editar borrador, finalizar, crear adenda y confirmar actualización odontográfica. No reutilizar el endpoint de edición para cambiar una evolución finalizada.
- El endpoint de finalización escribe en una transacción evolución, firma simple de cierre, auditoría y cambios de odontograma confirmados.
- La auditoría registra `INSERT`, cierre, intento denegado de edición, adenda y actualización odontográfica con autor y fecha. Evitar secretos y datos no necesarios en logs técnicos.

## Diseño de pantallas

- La pestaña **Odontograma** dentro de la ficha reemplaza la transición de M1 por el componente funcional integrado. Mantiene permanente, temporal y mixta; permite elegir pieza/cara y abrir su línea de tiempo.
- La pestaña **Evoluciones** muestra listado cronológico, filtros por fecha, estado y pieza, y acciones separadas para continuar borrador, finalizar o crear adenda. Una finalizada muestra estado bloqueado, fecha/hora y usuario de cierre.
- La leyenda combina color, texto, icono/patrón y `aria-label`: ningún estado se interpreta solo por color. Las piezas ausentes conservan una marca «×» textual; estados de hallazgo tienen etiqueta accesible en el control y en la línea de tiempo.
- El formulario de evolución agrupa cita, diagnóstico, procedimiento, piezas/caras, material y observaciones. La confirmación de actualizar odontograma muestra una comparación antes/después antes de guardar.
- Se mantiene la retícula de [[04 Tecnico/Sistema de diseño]]: área máxima `1280px`, separación `20px`, paneles `16px`, controles `46px` y navegación sin desbordes en móvil.

## Criterios de aceptación medibles

1. La pestaña Odontograma muestra las 32 piezas permanentes, las 20 temporales y la vista mixta; permite registrar solo caras anatómicamente válidas y conserva unicidad por historia/pieza/cara.
2. El catálogo visible muestra los nueve estados estandarizados, con «Obturación / restauración» como etiqueta de `RESTAURADO`; no se alteran códigos existentes durante la migración.
3. Una pieza puede consultarse por rango de fechas y comparar dos fechas; la interfaz muestra estado anterior/final y cambios intermedios con fecha, cara y vínculo de evolución cuando exista.
4. Una evolución permite registrar cita, diagnóstico, procedimiento, una o más piezas/caras, material de texto y observaciones; una cita de otro paciente o FDI/cara inválidos recibe `400` y no escribe datos.
5. Una evolución `FINALIZADA` no puede editarse por API ni UI. Un intento directo recibe rechazo y queda auditado; no puede volver a borrador.
6. Una corrección de una finalizada crea una adenda nueva con motivo, fecha, usuario y referencia a la original; el contenido y `updatedAt` clínico de la original no cambian.
7. El cierre registra el usuario único autenticado y fecha/hora; la interfaz lo diferencia de una firma digital avanzada.
8. Al finalizar, la actualización odontográfica es opcional y requiere confirmación por pieza/cara. Si se confirma, registra auditoría y enlace a evolución/adenda; si se omite, el odontograma no cambia.
9. RLS/API permiten solo la cuenta incluida en la lista blanca para historia, odontograma, evolución y auditoría; segunda cuenta y sesión ausente son denegadas según M0.
10. Pruebas existentes de historia, odontograma y evoluciones siguen pasando; se agregan pruebas de transición, cierre inmutable, adenda, migración legada, vínculo cita/pieza/cara, auditoría y accesibilidad de leyenda.

## Dependencias, riesgos y plan de reversión

### Dependencias

- M0 aplicado y comprobado en el proyecto de prueba: usuario único autorizado, JWT/RLS cerrados, respaldo y auditoría base. En el estado actual no está aplicado.
- M1 implementado: ficha unificada, historial del paciente y navegación por pestañas. En el estado actual M1 está planificado.
- Validación del odontólogo sobre transiciones y catálogo final antes de volverlas restricciones técnicas.

### Riesgos y reversión

| Riesgo | Mitigación | Reversión |
| --- | --- | --- |
| Transición clínica demasiado rígida o insuficiente | Revisar matriz con el odontólogo y cubrirla con pruebas antes de forzarla en base de datos. | Desactivar solo la nueva validación de transición mediante versión anterior; conservar auditoría y estados existentes. |
| Bloqueo impide corregir atención real | Adenda clara con motivo obligatorio y vista comparativa. | Volver a la interfaz anterior solo para recuperar acceso al flujo; no habilitar edición del original finalizado ni borrar adendas. |
| Migración pierde detalle de piezas | Columnas/tablas aditivas, conteos y respaldo de ensayo. | Conservar `piezas` original; retirar tabla/columnas nuevas solo antes de datos nuevos o restaurar respaldo ante corrupción. |
| Actualización odontográfica inconsistente con evolución | Confirmación explícita, transacción y referencia auditada. | Revertir mediante nueva adenda/cambio auditado; no editar ni borrar el evento histórico. |
| Leyenda basada solo en color | Pruebas de lector de pantalla, texto e iconos/patrones. | Restaurar el componente anterior mientras se corrige accesibilidad. |

## Entregables

1. Pestañas Odontograma y Evoluciones integradas en la ficha de paciente.
2. Catálogo estandarizado, validación de cara/transición y línea de tiempo comparativa por pieza.
3. Evolución con cita, piezas/caras, material de texto, cierre confirmado y bloqueo inmutable.
4. Adendas trazables y vínculo opcional/auditado entre evolución y odontograma.
5. Migraciones aditivas, respaldo ensayado y plan de reversión.
6. API, RLS de usuario único, auditoría y pruebas de seguridad/regresión/accesibilidad.
