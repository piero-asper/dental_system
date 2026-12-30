# M0 — Seguridad y acceso único

Actualizado el 30 de diciembre de 2026.

## Resultado

La API y las políticas RLS de las 18 tablas de dominio autorizan únicamente la cuenta confirmada que figura en la lista blanca. La cuenta anterior se conserva en Supabase Auth sin acceso a los datos. El criterio de cierre se acordó el 30 de diciembre de 2026. El usuario confirmó el acceso tras restablecer la contraseña.

- Diagnóstico de producción de solo lectura correcto. Registro público y acceso anónimo desactivados.
- Validación local de la fase 1 con 57 pruebas unitarias de backend, 136 HTTP y 75 de frontend. Ambos proyectos pasaron el análisis estático y la compilación.
- La interfaz permite cambiar de cuenta cuando la API responde 403. La opción de reintentar se reserva para fallos de conexión.

M0 está aplicado en el proyecto de prueba y en la base de datos de producción. Protege las tablas del dominio con RLS y permite el acceso directo solamente a la única cuenta de Supabase Auth registrada en la lista blanca. La API M0 valida la sesión antes de usar Prisma y rechaza cuentas no autorizadas.

La comprobación de la aplicación se hizo localmente contra producción: la cuenta de producción incluida en la lista blanca inició sesión y abrió Pacientes. No se publicó ni se modificó un proveedor de despliegue remoto durante esta comprobación.

## Ramas y migración

- Trabajo M0: `feature/sprint-0-seguridad`.
- Migración: `20261212090000_sprint0_usuario_unico_rls`.
- Estado base: seis migraciones Prisma aplicadas en prueba; M0 es la séptima.
- Producción: el estado de Prisma mostró únicamente M0 pendiente y `prisma migrate deploy` aplicó esa migración.

La migración crea `configuracion_acceso_usuario`, conserva una sola fila de autorización, activa RLS en las 18 tablas del dominio y añade políticas que llaman a `es_usuario_autorizado()`. No se incluyó una tabla ficticia ni se modificaron datos clínicos.

## Comprobaciones realizadas

- Proyecto de prueba separado: migraciones, RLS base y M0 aplicados.
- Consulta de rol: la conexión de Prisma tiene `BYPASSRLS`; por eso la autorización de los endpoints se aplica en el guard y no se debe exponer la conexión de base de datos.
- Matriz de seguridad de prueba: 24 de 24 resultados correctos. Sin sesión recibió 401; una segunda cuenta recibió 403 en la API y no obtuvo filas mediante Supabase RLS; la cuenta autorizada recibió 200 en pacientes, historias, pagos e inventario por ambos canales.
- Recuperación de lista blanca ensayada en prueba con un `INSERT ... ON CONFLICT` que reemplaza el UID autorizado sin desactivar RLS.
- Respaldo de prueba: creado con `pg_dump`, listado con `pg_restore --list` y restaurado en el esquema aislado `m0_restore_check`; se verificaron pacientes, historias, pagos e insumos.
- Producción: respaldo manual del esquema `public` creado antes de M0 y verificado con `pg_restore --list`.

## Operación y recuperación

El plan Free no ofrece respaldos automáticos. Antes de cualquier cambio futuro en producción se debe crear y verificar un respaldo manual con `pg_dump`; este respaldo cubre el esquema de aplicación `public`, no sustituye una exportación independiente de Auth o Storage.

Si se pierde acceso, un propietario del proyecto debe abrir el SQL Editor de producción, crear o identificar una cuenta confirmada y actualizar la única fila de `configuracion_acceso_usuario` con su UID. Esta recuperación no borra datos ni desactiva RLS.

## Riesgo reevaluado

El riesgo de que una sesión ausente o una segunda cuenta lea datos clínicos por la API o por RLS quedó reducido y validado en prueba. El riesgo residual principal es administrativo: una conexión de base de datos con privilegio de servidor puede eludir RLS, por lo que `DATABASE_URL` y `DIRECT_URL` siguen siendo secretos exclusivos del backend.

La validación de sesión del runtime M0 usa `SUPABASE_AUTH_KEY`, una clave pública de Supabase, junto con el token de usuario. No necesita privilegios de administrador para validar un token. Las utilidades administrativas que todavía usan `SUPABASE_SERVICE_ROLE_KEY` permanecen fuera del flujo normal y deben volver a validarse con una clave de servicio activa antes de usarse.

No se registran en esta nota contraseñas, claves, URLs completas, tokens, UUIDs ni datos clínicos.

## Inicio local y próximas verificaciones

1. Usar la rama de la entrega o la versión de develop que ya incluya M0. Revisar el entorno de destino antes del arranque.
2. Instalar dependencias con `npm ci` en backend y frontend. Usar las variables indicadas en [[04 Tecnico/Arquitectura y acceso]] sin versionar los archivos de configuración local.
3. Abrir dos terminales. Ejecutar `npm --prefix backend run start:dev` en una y `npm --prefix frontend run dev -- --port 5173 --strictPort` en la otra. El puerto explícito coincide con CORS y la redirección de recuperación.
4. Comprobar `/api/health/dependencias` y abrir Dental System en Brave en `http://localhost:5173`. Si el proyecto está en restauración, esperar a que Supabase vuelva a responder.
5. Para verificar el acceso ejecutar `npm run auth:check` desde backend con la configuración de diagnóstico. La comprobación no modifica las cuentas.
6. Si se pierde la contraseña, usar únicamente un buzón controlado por el titular o la recuperación administrativa de Supabase para la identidad autorizada. El script histórico `recover-access.cjs` presupone una única identidad registrada y se detiene si hay varias. Nunca compartir enlaces de recuperación ni tokens.

La publicación remota de la API queda fuera de esta integración. Antes de publicar, comprobar las variables del entorno de destino, las políticas, la ausencia de claves privadas en el frontend y la restauración del respaldo. No repetir la migración M0 en producción.
