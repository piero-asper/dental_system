---
tipo: sprint
numero: 0
estado: parcial
prioridad: alta
esfuerzo: M
actualizado: 2026-12-30
---

# M0 — Seguridad y base

> **Fase 1 de seguridad verificada el 30 de diciembre de 2026.** La API y las políticas RLS de las 18 tablas de dominio autorizan únicamente la cuenta confirmada que figura en la lista blanca. La cuenta anterior se conserva en Supabase Auth sin acceso a los datos. Ver [[M0 - Seguridad y acceso único]].
>
> La entrega de seguridad cubre los 17 pasos de acceso único. Siguen pendientes del plan ampliado la fecha de nacimiento opcional, el cálculo de edad, el encabezado configurable y la unificación visual. La publicación remota requiere una validación independiente.

## Objetivo

Cerrar el sistema para un único odontólogo autorizado sin alterar su inicio de sesión ni los datos existentes, y consolidar el sistema visual común. El formulario de paciente conserva su alcance actual: nombres, apellidos y teléfono; se incorpora únicamente fecha de nacimiento opcional para calcular edad.

## Estado verificado al inicio

| Elemento | Evidencia verificada | Cambio del sprint |
| --- | --- | --- |
| Login | Supabase Auth por correo/contraseña; `JwtAuthGuard` verifica token y exige la condición de autenticación de Supabase. | Mantener el mismo login y verificar además que el `authUserId` sea el único autorizado. |
| Registro público | `backend/scripts/verify-auth.cjs` comprueba que esté desactivado; la última verificación de configuración informó una sola cuenta confirmada. | Mantener registro público y acceso anónimo desactivados; volverlo criterio de despliegue. |
| RLS | `backend/scripts/supabase-rls.sql` contiene políticas para `authenticated` con `USING (true)`; no distingue al propietario. | Sustituirlas por una condición de lista blanca de un único `auth.uid()`. |
| Clave de servicio | `SUPABASE_SERVICE_ROLE_KEY` se lee en `JwtAuthGuard`, `app.controller`, `verify-auth.cjs` y `recover-access.cjs`; `backend/.env.example` la declara. El frontend solo declara `VITE_SUPABASE_ANON_KEY` en su configuración fuente. | Mantener la clave solo en `backend/.env`; comprobar en despliegue que no aparezca en bundle, logs ni variables frontend. Exposición efectiva en producción: **No verificado**. |
| Pacientes | El esquema tiene columnas administrativas heredadas; DTO, select y formulario solo exponen nombres, apellidos y teléfono. | Añadir solo `fechaNacimiento` opcional, validar que no sea futura y calcular edad sin persistirla. |
| Header y retícula | `AppShell` muestra «Cuenta de la clínica» y el correo; el sistema de diseño ya define `max-width: 1280px` y medidas comunes. | Mostrar nombre configurable del doctor y aplicar componentes/retícula comunes de manera uniforme. |

## Historias de usuario

- Como **odontólogo autorizado**, quiero que solo mi cuenta pueda entrar, consultar y modificar datos, para proteger toda la información de la clínica.
- Como **odontólogo**, quiero conservar mi correo, contraseña y login actuales tras el cambio, para no interrumpir la atención.
- Como **odontólogo**, quiero registrar fecha de nacimiento opcional, para consultar la edad calculada cuando sea clínicamente útil.
- Como **odontólogo**, quiero ver mi nombre en el encabezado, para reconocer la sesión activa sin incorporar una estructura multicuenta.
- Como **odontólogo**, quiero conservar auditoría de cambios clínicos y de pagos, para contar con respaldo histórico de las modificaciones.

## Modelo de acceso de usuario único

El modelo se limita a una clínica y una única cuenta autorizada. No incorpora entidades adicionales de acceso ni separa datos por recursos.

1. Definir una única lista blanca de `authUserId` con exactamente un UUID autorizado. La implementación recomendada es una configuración protegida de base de datos y una función SQL `SECURITY DEFINER` de lectura mínima que compare `auth.uid()` contra ese UUID; la tabla de configuración no se expone al cliente. Alternativamente se permite una política con UUID fijo gestionado por migración. La decisión final debe documentar cómo se rota la cuenta sin abrir el registro público.
2. En **todas** las tablas de dominio (`pacientes`, `citas`, historia clínica, odontograma, auditoría, tratamientos, presupuestos, pagos, comprobantes, caja, insumos, inventario y agenda), RLS habilitada y una política `FOR ALL` que permita `SELECT`, `INSERT`, `UPDATE` y `DELETE` solo cuando la función de lista blanca sea verdadera. `anon` y cualquier `authenticated` no incluido quedan sin privilegios ni políticas permisivas.
3. El backend conserva la validación del JWT contra Supabase y, después, compara `authUserId` con la misma lista blanca. Usuario ausente: `401`; token válido de otra cuenta: `403` sin revelar datos.
4. El registro público y usuarios anónimos permanecen desactivados en Supabase Auth. El diagnóstico `auth:check` debe comprobar exactamente una cuenta autorizada y confirmada, lista blanca coincidente y políticas RLS cerradas.
5. La auditoría de modificaciones clínicas y de pagos se conserva y se amplía solo si hace falta incluir el identificador de la cuenta única; no se elimina por ser sistema de una persona.

## Datos de paciente: DTO y formulario

| Campo | Estado actual verificado | Cambio y validación |
| --- | --- | --- |
| Fecha de nacimiento | Columna existente; no está en DTO/formulario. | Fecha ISO válida y no futura. La edad se calcula al consultar o mostrar; no se crea `edad` en Prisma/SQL. |

Documento, correo, dirección y contacto de emergencia son columnas heredadas del esquema, pero quedan fuera de M0 y M1 porque el alcance actual del formulario es mínimo.

Los datos se devuelven solo en detalle/formulario y nunca por rutas de coincidencia o búsqueda global si no son necesarios. Aunque existe un solo usuario, evitar su exposición en URLs, logs, caché y exportaciones no requeridas.

## API, RLS, navegación y diseño

### API y RLS

- Reemplazar la condición genérica de `JwtAuthGuard` por verificación de usuario autorizado, reutilizable por todos los controladores.
- El endpoint de sesión devuelve únicamente `authUserId`, correo y nombre configurable del doctor; no incorpora datos clínicos.
- Las consultas Prisma reciben el actor desde el servidor para auditoría, nunca desde el cliente.
- Las pruebas RLS se ejecutan con JWT del usuario autorizado, JWT de una segunda cuenta y sin JWT. Las pruebas API no usan la clave de servicio como identidad del usuario.
- La clave de servicio no se devuelve en ninguna respuesta. El repositorio demuestra que la configuración frontend no la referencia; inspección del hosting, bundles publicados, secretos del CI y logs: **No verificado** y obligatorio antes de producción.

### Navegación y sistema visual

- El sidebar mantiene los módulos actuales para el único odontólogo: Dashboard, Pacientes, Citas, Historias, Tratamientos, Pagos, Inventario, Reportes y Configuración.
- El header reemplaza «Cuenta de la clínica» por el nombre configurable del doctor y su correo. La fuente persistente de ese nombre no existe hoy: **No verificado**; puede provenir de una configuración de clínica de una sola fila.
- Aplicar [[04 Tecnico/Sistema de diseño]]: área máxima `1280px`, padding común responsivo, separación `20px`, paneles de `16px` y controles mínimos de `46px`. Consolidar `PageHeader`, `SectionCard`, `FilterBar`, `DataTable`, `EmptyState` e `IconButton` con tooltip.

## Plan de migración sin romper el login

1. Respaldar la base, ensayar restauración e inventariar datos. Datos reales/relaciones de producción: **No verificado**.
2. Obtener de Supabase el `authUserId` de la cuenta confirmada actual sin mostrarlo en documentación ni logs; registrar ese UUID en la lista blanca protegida.
3. Aplicar una migración aditiva para la configuración de acceso, si se elige esa variante; no modificar credenciales de Auth.
4. Desplegar backend compatible: autentica como hoy y solo después exige coincidencia con la lista blanca. Probar que la cuenta actual conserva correo, contraseña, recuperación y sesión al recargar.
5. Reemplazar las políticas RLS `USING (true)` por las políticas de usuario único, primero en staging y luego en producción con ventana controlada.
6. Ampliar DTO, select de repositorio, respuestas y formulario de paciente; estas columnas ya existen, por lo que no se requiere migración de datos para ellas.
7. Ejecutar pruebas de API/RLS con segunda cuenta y sin sesión, y verificar que los conteos de datos permanecen idénticos antes/después.

### Orden operativo obligatorio

1. Aplicar en el proyecto de prueba la migración versionada con `prisma migrate deploy`; no usar `prisma migrate dev` ni `prisma db push`. La migración crea la configuración cerrada y las políticas, pero no guarda ningún UUID en Git.
2. Desde el SQL Editor, con una sesión administrativa, cargar el UUID de la cuenta autorizada en la fila protegida de lista blanca. Confirmar que existe exactamente una fila y que coincide con la cuenta de prueba confirmada.
3. Desplegar/activar el guard JWT que consulta esa lista. Nunca activar el guard antes de completar el paso anterior.
4. Ejecutar las pruebas de API y RLS con sesión ausente, segunda cuenta y cuenta autorizada. Producción solo recibe la misma secuencia después de respaldo confirmado.

Si la lista blanca está vacía, el guard deniega toda solicitud protegida con `403`; registra únicamente el identificador técnico de la condición `AUTHORIZED_USER_NOT_CONFIGURED`, sin token, correo, UUID ni datos clínicos. La respuesta al cliente es genérica y no revela si existe una cuenta autorizada.

**Recuperación controlada:** entrar al SQL Editor del proyecto afectado con una cuenta administrativa, insertar o corregir la única fila de lista blanca con el UUID de la cuenta confirmada, verificar acceso con esa cuenta y recién entonces retirar el modo de mantenimiento. No se restaura una política permisiva `USING (true)` como mecanismo de recuperación.

### Checkpoint de implementación aislada

Existe un commit WIP local en `feature/sprint-0-seguridad` que conserva la Fase 1 y sus 21 pruebas locales. No se ha enviado a remoto ni aplicado contra Supabase. Antes de continuar, debe rebasarse sobre `develop` una vez integrado el commit `31f3aec`; la migración de M0 debe mantener un identificador posterior a `20261127010000_codigos_visibles`. El checkpoint no contiene archivos `.env`, UUID ni credenciales.

Antes de cualquier conexión a una base de datos, la Fase 1 requiere un preflight que imprima solamente el *project ref* de `DATABASE_URL`, `DIRECT_URL` y `SUPABASE_URL`, y que aborte si coincide con el ref de producción entregado fuera del repositorio. El preflight y las migraciones se ejecutan únicamente en el proyecto de prueba después de su configuración manual.

## Criterios de aceptación medibles

1. Registro público y usuarios anónimos aparecen desactivados en la verificación de Supabase; la lista blanca tiene una sola fila que corresponde a una cuenta activa y confirmada. Las demás identidades no tienen acceso.
2. La cuenta actual inicia sesión antes y después del despliegue con las mismas credenciales, recupera sesión al recargar y puede usar los módulos existentes.
3. Con JWT de una segunda cuenta de prueba, API devuelve `403` y RLS devuelve cero filas/denegado para pacientes, historias, pagos e inventario. Sin sesión, API devuelve `401` y RLS no permite ninguna operación en esas tablas.
4. Con JWT autorizado, API/RLS permiten únicamente las operaciones previstas y los cambios clínicos/de pagos mantienen la auditoría histórica.
5. No queda ninguna política de dominio con `USING (true)` o `WITH CHECK (true)` para el grupo `authenticated`; `anon` no posee permisos de datos.
6. La clave de servicio no está en archivos frontend, runtime-config ni respuestas. La revisión de bundle/hosting/CI se registra como evidencia antes de producción.
7. DTO y formulario permiten `fechaNacimiento` opcional y rechazan una fecha futura; la edad se calcula en la respuesta/interfaz y no aparece una columna `edad` en el esquema. El formulario sigue solicitando solo nombres, apellidos, teléfono y fecha de nacimiento opcional.
8. Header muestra nombre del doctor configurado y correo; todas las pantallas principales respetan la misma retícula, `max-width` y padding en escritorio/móvil.
9. Pruebas automatizadas existentes siguen pasando y se agregan pruebas del usuario no autorizado, RLS, compatibilidad de login, DTO/formulario y auditoría de modificaciones.

## Dependencias, riesgos y reversión

| Migración/fase | Riesgo | Punto de control | Reversión |
| --- | --- | --- | --- |
| M0. Respaldo y lista blanca | UUID equivocado bloquea al odontólogo. | Restauración ensayada y UUID contrastado con la cuenta confirmada sin mostrarlo. | Detener antes de desplegar; no hay cambio de datos. |
| M1. Configuración de usuario autorizado | La lista blanca no coincide con Auth. | Prueba de login/API con la cuenta actual en staging. | Revertir la migración aditiva solo si no tiene dependencias; de lo contrario deshabilitarla y restaurar el respaldo de M0. |
| M2. Guard JWT | API devuelve 403 a la cuenta válida. | Pruebas con cuenta autorizada, segunda cuenta y sin sesión. | Desplegar backend anterior que conserva login; mantener la configuración de lista blanca para no perder trazabilidad. |
| M3. RLS cerrada | Interrupción de lectura/escritura o política demasiado permisiva. | Pruebas directas con tres contextos y verificación de tablas. | Restaurar las políticas SQL versionadas previas y aplicación anterior; restaurar respaldo M0 solo ante corrupción, no para corregir una política. |
| M4. DTO/formulario/header | Error de validación o interfaz no compatible. | Pruebas de paciente y revisión visual. | Desplegar frontend/API anterior; las columnas de paciente ya existen y no se elimina información. |

## Fuera de alcance — reactivar solo si la clínica crece

Múltiples usuarios, perfiles/roles, recepción, administración separada, múltiples sedes, `sedeId`, selector de sede, varios odontólogos, sillones como recurso de agenda, permisos por módulo y agenda por odontólogo/sillón. Para reactivarlos se requerirá una nueva evaluación de seguridad, migración de datos, modelo de permisos, RLS por alcance y pruebas de aislamiento.

## Entregables

1. Lista blanca de usuario único, guard JWT reforzada y diagnóstico `auth:check` actualizado.
2. Políticas RLS cerradas para todas las tablas de dominio, con script versionado de reversión.
3. Evidencia de Supabase: registro público/anon desactivados, cuenta autorizada confirmada y prueba de segunda cuenta/sin sesión denegada.
4. DTO, repositorio, respuestas y formulario de Paciente para fecha de nacimiento opcional y edad calculada.
5. Header con nombre del doctor, componentes visuales comunes y retícula uniforme.
6. Pruebas de API, RLS, login, formulario y auditoría de modificaciones clínicas/de pagos.
