# M0 — Seguridad y acceso único

Actualizado el 15 de diciembre de 2026 (America/Bogota).

## Resultado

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

No ejecutar operaciones contra Supabase durante la ventana de mantenimiento informada: 15 de diciembre, 09:15–10:15. Las operaciones de esta nota se realizaron fuera de esa ventana.

## Riesgo reevaluado

El riesgo de que una sesión ausente o una segunda cuenta lea datos clínicos por la API o por RLS quedó reducido y validado en prueba. El riesgo residual principal es administrativo: una conexión de base de datos con privilegio de servidor puede eludir RLS, por lo que `DATABASE_URL` y `DIRECT_URL` siguen siendo secretos exclusivos del backend.

La validación de sesión del runtime M0 usa `SUPABASE_AUTH_KEY`, una clave pública de Supabase, junto con el token de usuario. No necesita privilegios de administrador para validar un token. Las utilidades administrativas que todavía usan `SUPABASE_SERVICE_ROLE_KEY` permanecen fuera del flujo normal y deben volver a validarse con una clave de servicio activa antes de usarse.

No se registran en esta nota contraseñas, claves, URLs completas, tokens, UUIDs ni datos clínicos.

## Continuar desde otro equipo

Estado guardado el 16 de diciembre de 2026:

- La rama de trabajo es `feature/sprint-0-seguridad`; contiene los commits locales de M0 y debe usarse para retomar o abrir el PR hacia `develop`.
- La migración M0 ya está aplicada en producción. No ejecutar de nuevo SQL base ni crear una migración alternativa.
- La cuenta de producción incluida actualmente en la lista blanca es la cuenta nueva creada durante la validación. El UID no se registra en Git; para cambiarla o recuperar acceso, seguir el procedimiento de esta nota desde el SQL Editor de producción.
- El backend M0 se validó localmente contra producción en el puerto 3000 y el frontend local en el puerto 5176. Antes de iniciar procesos en un equipo nuevo, cerrar procesos antiguos que usen esos puertos.
- El backend requiere una configuración local no versionada. Para validar sesiones, `SUPABASE_AUTH_KEY` debe contener la misma clave pública que el frontend usa como `VITE_SUPABASE_ANON_KEY`. No copiar ni versionar archivos `.env`.
- Las claves de servicio probadas durante la sesión no fueron aceptadas por el API Gateway. La aplicación normal no depende de ellas para validar sesiones; las utilidades administrativas que sí las necesitan deben volver a verificarse antes de usarse.
- Antes de abrir el PR, ejecutar `git status --short` y confirmar que no aparece ningún `.env`, respaldo, token, clave o archivo temporal.

### Pasos exactos para reanudar

1. En la otra computadora, obtener la rama publicada:

   ```powershell
   git clone https://github.com/piero-asper/dental_system.git
   Set-Location dental_system
   git switch --track origin/feature/sprint-0-seguridad
   ```

   Si el repositorio ya existe, usar `git fetch origin` y después `git switch feature/sprint-0-seguridad`.

2. Crear los archivos locales desde los ejemplos; estos archivos no se suben a Git:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   Copy-Item frontend/.env.example frontend/.env
   ```

3. Completar los valores de producción manualmente en los `.env`, sin pegarlos en chats ni commits:

   - En `frontend/.env`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `VITE_API_URL=http://127.0.0.1:3000/api`.
   - En `backend/.env`: `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_AUTH_KEY`, `NODE_ENV`, `PORT` y `CORS_ORIGIN`.
   - `SUPABASE_AUTH_KEY` debe ser exactamente la misma clave pública usada en `VITE_SUPABASE_ANON_KEY`.
   - Si se usa el frontend en el puerto 5176, añadir `http://127.0.0.1:5176` a `CORS_ORIGIN`. En un equipo sin otro servidor local, usar el puerto 5173 evita ese ajuste.
   - No ejecutar `prisma migrate deploy` contra producción: M0 ya está aplicada. Usar `npx prisma migrate status` solo si se necesita comprobar el estado.

4. Instalar dependencias y arrancar en dos terminales:

   ```powershell
   Set-Location backend
   npm ci
   npm run start:dev
   ```

   ```powershell
   Set-Location frontend
   npm ci
   npm run dev
   ```

5. Abrir el navegador en la URL que indique Vite, iniciar sesión con la cuenta que está en la lista blanca y abrir Pacientes. Si el backend no inicia, comprobar primero que el puerto 3000 no esté ocupado. Si el frontend usa un puerto distinto de 5173, ajustar CORS como se indicó antes.

6. Antes de continuar código, comprobar el estado y crear el PR en borrador cuando corresponda:

   ```powershell
   git status --short
   git push -u origin feature/sprint-0-seguridad
   gh pr create --draft --base develop --head feature/sprint-0-seguridad --title "feat(security): M0 acceso único y RLS"
   ```

El PR no se creó automáticamente; la rama ya está disponible en GitHub. Revisar el diff y los checks antes de fusionarlo hacia `develop`.
