---
tipo: sprint
numero: 6
estado: planificado
prioridad: media
esfuerzo: M
actualizado: 2026-12-12
---

# M6 — Imágenes, consentimientos, recetas y auditoría

> **Estado: Planificado.** Ya existe auditoría clínica inmutable y movimientos financieros/de inventario con trazabilidad específica. No existen almacenamiento privado de archivos, consentimientos, recetas PDF ni auditoría unificada verificable.

## Objetivo

Incorporar evidencia clínica privada, documentos versionados, recetas PDF e historial unificado de cambios, sin afirmar firma digital avanzada ni definir retención legal sin validación.

## Historias de usuario

- Como **odontólogo**, quiero adjuntar radiografías y fotos a la ficha, para comparar el antes y después de la atención.
- Como **odontólogo**, quiero registrar un consentimiento versionado o el escaneo firmado, para asociarlo al procedimiento sin alterar el original.
- Como **odontólogo**, quiero emitir recetas e indicaciones en PDF y conservar su emisión, para entregar recomendaciones trazables.
- Como **odontólogo**, quiero consultar auditoría de paciente, pagos, inventario y documentos, para respaldar modificaciones relevantes.

## Qué ya existe y qué falta

| Área | Evidencia verificada | Falta |
| --- | --- | --- |
| Imágenes/documentos | No se verificaron tablas, rutas, almacenamiento ni componentes. | Implementación completa. |
| Auditoría clínica | Existe `auditoria_historias_clinicas`, inmutable, para historia/evolución/odontograma. | Auditoría unificada de paciente, pagos, inventario y documentos. |
| Pagos/inventario | Hay movimientos y protecciones específicas; auditoría transversal consultable: **No verificado**. | Consolidación de eventos. |
| PDF/recetas | No se verificó generador PDF ni entidad de receta. | Implementación completa. |

## Tablas, entidades y migración

| Entidad | Cambio y relación |
| --- | --- |
| `archivos_clinicos` | Nueva N:1 con paciente: tipo, almacenamiento privado, clave de objeto, MIME, tamaño, hash, metadatos, fecha, origen y estado. |
| `comparaciones_imagen` | Nueva: enlaza dos o más archivos del mismo paciente como antes/después, con descripción. |
| `plantillas_consentimiento` / `consentimientos` | Plantilla versionada y aceptación N:1 con paciente, con referencia opcional a `plan_items` o `evoluciones_clinicas`. Guarda versión, fecha, método (`ACEPTACION`, `ESCANEO`) y archivo opcional. |
| `recetas` / `receta_items` | Nueva cabecera N:1 con paciente/evolución y líneas de indicación; PDF generado, hash, fecha de emisión y archivo privado. |
| `auditoria_unificada` | Índice de eventos de paciente, pagos, inventario y documentos; referencia al recurso y actor/fecha, sin duplicar todo el contenido sensible. |

Migración es aditiva; no se mueve información clínica existente porque no hay archivos verificados. Se enlazan auditorías actuales mediante referencias de solo lectura cuando sea posible; si no, se conservan como fuentes separadas. Reversión: deshabilitar carga/emisión, conservar objetos y metadatos; no eliminar evidencia clínica. Restaurar respaldo únicamente ante corrupción.

## API y RLS

- Depender de M0 aplicado: lista blanca y RLS cerrada para metadatos/tablas. El almacenamiento usa bucket privado, nunca URL pública; API entrega URL firmada de corta vigencia tras validar usuario autorizado y paciente.
- Validar MIME, tamaño, hash y pertenencia al paciente; registrar carga, lectura/descarga relevante, emisión y anulación lógica.
- Consentimiento válido en este sprint: documento versionado más registro de aceptación autenticada o escaneo del firmado. Firma digital avanzada, certificado, biometría y validación criptográfica quedan fuera del núcleo.
- PDF se genera en servidor, se guarda privado y se registra; nunca se usa URL permanente expuesta.

## Diseño de pantallas

- Activar pestañas **Imágenes** y **Documentos** de la ficha.
- Imágenes: galería cronológica, filtro por tipo, comparación antes/después con etiquetas, metadatos y estado de carga.
- Documentos: consentimientos, recetas e indicaciones con versión, emisión y descarga temporal.
- Auditoría: línea de tiempo filtrable por recurso/fecha/acción, con estados vacíos compactos y sin revelar contenido innecesario.

## Criterios de aceptación medibles

1. Una imagen solo se accede mediante URL firmada temporal para el usuario autorizado; segunda cuenta/sesión ausente no obtienen metadatos ni URL.
2. Cada archivo conserva paciente, hash, MIME, tamaño, fecha y auditoría; comparación antes/después no permite archivos de pacientes distintos.
3. Un consentimiento conserva plantilla/versionado y aceptación o escaneo; no se describe como firma digital avanzada.
4. Una receta genera PDF privado, registra emisión y no se modifica: una corrección emite nueva versión/anulación lógica.
5. Dado al menos un evento de paciente, pago, inventario y documento, la auditoría unificada devuelve los cuatro sin borrar ni alterar las auditorías originales.
6. La política publicada indica conservación de historia, imágenes y documentos por 20 años **a validar con asesoría legal** y no existe eliminación automática antes de esa validación.
7. Las pestañas Imágenes/Documentos son navegables por teclado, muestran estado vacío accesible y solo solicitan metadatos/URL firmada para el usuario de la lista blanca.

## Dependencias, riesgos y plan de reversión

Depende de M0, ficha de M1 y evoluciones de M2. Riesgos: exposición por URL, archivo malicioso, costo/retención y consentimiento ambiguo. Mitigar con bucket privado, URLs breves, validación, antivirus/proveedor por decidir (**No verificado**) y política aprobada. Revertir deshabilitando funciones y preservando metadatos/objetos; no borrar evidencia.

## Entregables

1. Almacenamiento privado, metadatos, galería y comparación de imágenes.
2. Consentimientos versionados con aceptación/escaneo.
3. Recetas e indicaciones PDF registradas.
4. Auditoría unificada y política de conservación pendiente de validación legal.
5. Pestañas Imágenes/Documentos y pruebas de privacidad/RLS.
