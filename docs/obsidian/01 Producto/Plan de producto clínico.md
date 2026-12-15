---
tipo: producto
estado: activo
actualizado: 2026-12-12
---

# Plan de producto clínico

## Objetivo y alcance

Convertir Dental System en el sistema operativo de una clínica odontológica peruana: un expediente clínico seguro por paciente, una agenda operable, tratamientos y presupuestos trazables, pagos vinculados y control de inventario.

El núcleo inicial cubre pacientes, anamnesis, odontograma, evoluciones, presupuesto, pagos, agenda, inventario, auditoría y reportes operativos para una clínica con un solo odontólogo y un único usuario autorizado.

### Principios de alcance

- La ficha del paciente es el eje del producto: Datos, Anamnesis, Odontograma, Plan, Evoluciones, Pagos, Imágenes y Documentos.
- La edad se calcula desde `fechaNacimiento` al consultar o mostrar datos; **no se persiste como columna**.
- No se incluyen contraseñas, tokens ni datos clínicos reales en esta bóveda ni en archivos `.env`.

## Riesgo crítico #1 — Acceso a datos sensibles

La RLS actual está activa y bloquea a `anon`, pero `backend/scripts/supabase-rls.sql` crea políticas con `USING (true)` para todo usuario autenticado: concede lectura de información clínica a cualquier cuenta autenticada y acceso completo a varias tablas no clínicas. Esto **no es aceptable** incluso con un solo usuario.

Antes de ampliar datos sensibles se debe completar M0: lista blanca de un único `authUserId`, validación en API y políticas RLS cerradas para cualquier otra cuenta. La comprobación `auth:check` debe confirmar una única cuenta operativa autorizada. Esta medida está planificada, no desplegada: la RLS actual admite a cualquier cuenta autenticada.

## Decisiones de diseño

La referencia visual vinculante es [[04 Tecnico/Sistema de diseño]].

1. **Retícula única.** Todas las pantallas usan el mismo contenedor: máximo `1280px`, centrado y con separación de `20px`; no hay módulos a ancho completo sin una razón funcional.
2. **Jerarquía repetible.** Cabecera de módulo → filtros/pestañas → contenido → estado vacío. Los listados, formularios y tableros no crean patrones propios sin reutilizar componentes base.
3. **Componentes reutilizables.** `PageHeader`, `SectionCard`, `FilterBar`, `DataTable`, `EmptyState`, `StatusBadge`, `IconButton` con tooltip y `Tabs` comparten medidas, iconos y comportamiento.
4. **Sobriedad clínica.** Fondo claro, superficie blanca, barra lateral `#064B46`, acción principal `#08786D`, bordes discretos, sin gradientes ni sombras decorativas. Los botones con icono usan `gap: 8px`.
5. **Header operativo.** Tendrá búsqueda global accesible con `Ctrl+K` y mostrará el nombre del doctor y correo de la sesión. Los iconos de fila siempre tendrán tooltip.

## Orden de sprints

| Mejora | Resultado | Prioridad | Esfuerzo |
| --- | --- | --- | --- |
| M0 | Seguridad de usuario único, RLS cerrada, fecha de nacimiento opcional y sistema visual común. | Alta | M |
| M1 | Ficha de paciente por pestañas, anamnesis estructurada y alertas clínicas visibles. | Alta | L |
| M2 | Cierre inmutable de evolución, adendas y trazabilidad clínica. | Alta | L |
| M3A | Plan, sesiones y presupuesto versionado sobre los módulos existentes. | Alta | L |
| M3B | Pagos, anulación, métodos y caja diaria sobre los flujos existentes. | Alta | M |
| M4A | Agenda única, calendario, transiciones, duración y lista de espera. | Alta | L |
| M4B | Panel del día y búsqueda global `Ctrl+K`. | Alta | M |
| M5 | Inventario por lote, vencimiento, kardex FEFO y consumo al finalizar evolución. | Media | L |
| M6 | Imágenes, consentimientos, recetas PDF, documentos y auditoría unificada. | Media | M |
| M7 | Reportes consolidados y prerrequisitos trazables de WhatsApp/SUNAT, sin integración. | Media | M |

Tareas transversales: reducir las cuatro vulnerabilidades críticas informadas por `npm audit` antes de producción, y aplicar la retícula de `1280px` con `PageHeader`, `SectionCard`, `FilterBar`, `DataTable`, `EmptyState`, `StatusBadge`, `IconButton` y `Tabs` reutilizables.

## Política de datos sensibles

Esta política es una especificación de producto; debe ser aprobada por el responsable de la IPRESS y asesoría legal antes de producción. La [NTS N.° 139-MINSA/2018/DGAIN](https://www.gob.pe/institucion/minsa/normas-legales/187487-214-2018-minsa) contempla veinte años de conservación de la historia clínica desde la última atención. La información del acto médico es reservada y los datos de salud son sensibles conforme a la [Ley N.° 29733](https://www.leyes.congreso.gob.pe/DetLeyNume_1p.aspx?xNorma=6&xNumero=29733&xTipoNorma=0).

| Dato | Quién lee | Quién modifica | Conservación y controles |
| --- | --- | --- | --- |
| DNI, nombres, contacto y fecha de nacimiento | Único odontólogo autorizado | Único odontólogo autorizado; el paciente puede solicitar corrección validada | Mientras exista relación clínica y, si integra historia, por el plazo clínico aplicable. `fechaNacimiento` genera edad en tiempo real. Registrar acceso y cambios. |
| Alertas médicas, alergias, enfermedades, medicación y embarazo | Único odontólogo autorizado | Único odontólogo autorizado; toda modificación queda auditada | Parte de la historia clínica: 20 años desde la última atención. Cifrado en tránsito/almacenamiento, acceso de lista blanca y sin exposición en búsquedas globales. |
| Radiografías y fotos clínicas | Único odontólogo autorizado | Único odontólogo autorizado; eliminación solo mediante procedimiento autorizado | Parte de la historia clínica: 20 años desde la última atención. Almacenamiento privado, URL firmada de corta vigencia, metadatos y descarga auditada. |
| Evoluciones, odontograma, consentimiento y documentos clínicos | Único odontólogo autorizado; paciente mediante proceso de entrega de copia | Autor de la atención mientras esté abierta; cierre inmutable con corrección aditiva auditada | 20 años desde la última atención; sin borrado físico desde la aplicación. |

Reglas transversales: lista blanca de usuario único, sesión identificable, auditoría de cambios clínicos y financieros, respaldo probado y sin borrado físico de evidencia clínica o de pagos.

## Fuera del núcleo inicial

| Función | Se posterga hasta | Requisitos previos |
| --- | --- | --- |
| WhatsApp: recordatorio, confirmación y lista de espera | M7 | Proveedor aprobado, consentimiento/opt-out verificable, plantilla, identidad del remitente, registro de entrega y respuesta, cola de reintentos. |
| Firma digital de consentimientos | M7 | Definir tipo de firma y validez requerida, identificación del firmante, evidencia temporal, documento inmutable/versionado, consentimiento y trazabilidad de IP/dispositivo cuando corresponda. |
| Boleta/factura electrónica SUNAT | M7 | RUC y régimen de la clínica, proveedor u OSE/PSE, certificado/credenciales protegidas, series y correlativos, notas de crédito y conciliación de estados. |

## Criterio para iniciar cada sprint

No se inicia un sprint si no existe: modelo de datos aprobado, acceso cerrado al usuario autorizado, contrato de API, diseño en la retícula común, migración reversible/probada y criterios de aceptación verificables. Cada sprint obtiene su propia nota en [[05 Backlog/Backlog del producto]].

## Fuera de alcance — reactivar solo si la clínica crece

Roles, perfiles, recepción, administración separada, múltiples usuarios, sedes, `sedeId`, selector de sede, varios odontólogos, sillones como recurso de agenda y permisos por módulo. Su reactivación requiere un sprint propio de modelo de acceso, migración y RLS por alcance.
