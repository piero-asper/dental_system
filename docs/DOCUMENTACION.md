# Documentación - Sistema de Gestión Dental

## Descripcion
Sistema web profesional para la gestión integral de una clínica dental. Permitirá administrar autenticación, pacientes, citas, historias clínicas, tratamientos, pagos, inventario, panel de indicadores y reportes.

## Stack
- Frontend: React + TypeScript.
- Backend: NestJS + TypeScript, API REST.
- Base de datos: PostgreSQL en Supabase.
- ORM: Prisma.
- Autenticacion: Supabase Auth.
- Autorizacion: usuario unico autenticado por Supabase Auth, validacion de JWT en backend y Row Level Security simple para usuarios autenticados.
- Archivos: Supabase Storage.
- Documentacion API: Swagger.
- Pruebas: Jest.
- CI: GitHub Actions.
- Contenedores: Compose/Podman para ejecución local y despliegue; PostgreSQL y autenticación continúan en Supabase.

## Usuarios
Sistema de usuario único (sin roles). El registro público y el acceso anonimo estan desactivados en Supabase. Existe una cuenta operativa con correo confirmado, creada manualmente y verificada durante Sprint 1. Tiene acceso total al sistema. El usuario confirmo la prueba real de acceso, persistencia al recargar y cierre de sesion.

## Estructura del proyecto
```text
sistema-dental/
├── docs/
│   ├── obsidian/
│   ├── GUIA_FLUJOS.md
│   ├── OPERACION_PRODUCCION.md
│   └── DOCUMENTACION.md
├── backend/
│   ├── prisma/
│   ├── scripts/
│   ├── src/
│   │   ├── common/
│   │   ├── config/
│   │   ├── modulos/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/
    └── src/
        ├── app/
        ├── shared/
        ├── features/
        └── main.tsx
```

## Reglas
- Backend y frontend son proyectos independientes, cada uno con su propio `package.json`.
- El frontend se comunica con el backend por API REST para los datos de negocio y directamente con Supabase Auth para iniciar, renovar y cerrar sesion.
- Un modulo no importa directamente de otro modulo; lo comun vive en `common/` en backend o `shared/` en frontend.
- Nombres de negocio en espanol y nombres tecnicos en ingles.
- Backend por capas: controller -> service -> repository.
- DTOs con validacion.
- Manejo centralizado de errores, logs y variables de entorno.
- `.env` nunca se sube ni se muestra.
- `SUPABASE_SERVICE_ROLE_KEY` y `DATABASE_URL` solo existen en backend.
- Frontend usa solamente la anon key de Supabase cuando sea necesaria para autenticacion.
- Commits convencionales.
- Ramas: `main`, `develop`, `feature/*`.
- Seguridad con validacion de entradas, RLS simple para usuarios autenticados y auditoria en historias clinicas.
- Pruebas unitarias por servicio y pruebas e2e en flujos criticos.
- Definition of Done: codigo revisado, probado y documentado en Swagger.

### Git y ramas
#### Ramas
- `main`: codigo estable, siempre funcionando. Solo recibe codigo desde `develop` al cerrar un sprint.
- `develop`: rama de integracion del sprint. Recibe cambios mediante Pull Request desde ramas de tarea.
- `feature/*`: una tarea o modulo concreto. Se crea desde `develop` y se borra al terminar.
- `fix/*`: correcciones puntuales. Se crea desde `develop` y se borra al terminar.
- `chore/*`: tareas tecnicas o de configuracion. Se crea desde `develop` y se borra al terminar.
- `docs/*`: cambios de documentacion. Se crea desde `develop` y se borra al terminar.
- Nunca se programa directo en `main` ni en `develop`.

#### Nombres de ramas
Formato general: `tipo/sprint-modulo-capa`.

Ejemplos:
- `feature/s1-autenticacion-backend`
- `feature/s2-pacientes-frontend`
- `fix/s2-pacientes-validacion-dni`
- `chore/s0-gitignore`
- `docs/actualizar-sprint`

Una rama corresponde a una tarea concreta. Para desarrollo funcional, separar por modulo y capa cuando aplique: backend o frontend.

#### Flujo de trabajo
1. Crear la rama desde `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/s1-autenticacion-backend
   ```

2. Trabajar con commits pequenos y descriptivos.

3. Antes de cada commit, revisar el estado:
   ```bash
   git status
   ```

   Confirmar que no aparezca ningun archivo `.env`.

4. Subir la rama:
   ```bash
   git push -u origin feature/s1-autenticacion-backend
   ```

5. Crear Pull Request en GitHub desde la rama de tarea hacia `develop`.

6. Antes de hacer merge:
   - Verificar que el CI pase.
   - Verificar que no aparezca ningun `.env`.
   - Revisar que el alcance corresponda a la tarea.

7. Despues del merge, limpiar la rama local y remota:
   ```bash
   git checkout develop
   git pull origin develop
   git branch -d feature/s1-autenticacion-backend
   git push origin --delete feature/s1-autenticacion-backend
   ```

#### Cierre de sprint
Al cerrar un sprint:
1. Crear Pull Request de `develop` hacia `main`.
2. Verificar que el CI pase.
3. Hacer merge solo cuando el sprint este validado.
4. Crear etiqueta de version desde `main`:
   ```bash
   git checkout main
   git pull origin main
   git tag -a v0.1.0 -m "Sprint 1: autenticacion"
   git push origin v0.1.0
   ```

#### Commits
Formato: `tipo(modulo): descripcion en minuscula`.

Ejemplos:
- `feat(pacientes): agregar busqueda por nombre`
- `fix(citas): corregir cruce de horarios`
- `refactor(pagos): separar calculo de deuda`
- `docs: actualizar SPRINT.md`
- `chore: agregar .env.example`
- `test(pacientes): pruebas del service`

#### Proteccion de ramas
En GitHub, configurar proteccion para `main`:
- Exigir Pull Request antes de unir.
- Exigir que el CI pase.
- Bloquear push directo.

Tambien se recomienda proteger `develop` para evitar commits directos y mantener todo cambio mediante Pull Request.

#### Reglas operativas
- Antes de cada commit se debe ejecutar `git status` y confirmar que no aparezca ningun `.env`.
- Al iniciar cada tarea se debe crear una rama desde `develop` con el nombre correcto.
- Al terminar cada tarea se deben indicar los comandos de commit, push, Pull Request y limpieza.
- Al cerrar un sprint se deben indicar los comandos de merge hacia `main` y etiqueta de version.
- El trabajo se guia paso a paso, con comandos listos para copiar y pegar.

## Variables de entorno
### Backend
- `DATABASE_URL`
- `DIRECT_URL`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `PORT`
- `NODE_ENV`
- `CORS_ORIGIN`

En desarrollo local, `CORS_ORIGIN` admite una lista de orígenes separada por comas: `http://localhost:5173,http://127.0.0.1:5173`. En producción debe contener únicamente el dominio público exacto del frontend.

### Frontend
- `VITE_API_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Configuracion inicial de Supabase
- Crear un proyecto en Supabase desde la cuenta de la clinica.
- Copiar la URL del proyecto en `SUPABASE_URL` y `VITE_SUPABASE_URL`.
- Copiar la anon key en `VITE_SUPABASE_ANON_KEY`.
- Copiar la service role key solo en `backend/.env` como `SUPABASE_SERVICE_ROLE_KEY`.
- No se requiere `SUPABASE_JWT_SECRET`: el backend verifica el token consultando Supabase Auth con las claves de firma vigentes del proyecto.
- Copiar la cadena de conexion transaccional en `DATABASE_URL`.
- Copiar la cadena directa en `DIRECT_URL`.
- Ejecutar migraciones Prisma cuando existan credenciales reales.
- Ejecutar `backend/scripts/supabase-rls.sql` despues de crear las tablas.

### Cuenta de acceso (Sprint 1)
1. En Supabase, abrir Authentication -> Sign In / Providers, desactivar Allow new users to sign up y guardar. Mantener el acceso con correo habilitado y el acceso anonimo desactivado.
2. En Authentication -> Users -> Add user -> Create new user, crear la cuenta operativa con correo y contraseña. Confirmar la cuenta con Auto Confirm User si aparece esa opcion.
3. Guardar la contraseña fuera del repositorio; nunca incluirla en archivos de seguimiento ni chats.
4. Ejecutar `npm run auth:check` desde backend: debe mostrar registro publico desactivado, exactamente una cuenta y las 18 tablas de dominio con RLS. La comprobación actual no demuestra aislamiento entre cuentas autenticadas: M0 debe cerrar esas políticas al usuario autorizado.
5. Con ambos servidores locales activos, abrir `/pacientes` sin sesion: debe redirigir a `/login`. Ingresar con la cuenta, comprobar el retorno a pacientes, recargar y verificar que se conserva la sesion. Cerrar sesion y comprobar que las rutas privadas vuelven a exigir acceso.
6. Si el backend no responde, la aplicacion bloquea el acceso y permite reintentar la verificacion de sesion.

Referencia de configuracion: https://supabase.com/docs/guides/auth/general-configuration

### Entrega de cambios del Sprint 1
Version de entrega: `v0.1.0` (Sprint 1: autenticacion).

La implementacion y la documentacion de cierre se entregan en el [PR #2](https://github.com/piero-asper/dental_system/pull/2), desde `feature/s1-autenticacion` hacia `develop`. La promocion a `main` se realiza mediante un segundo Pull Request desde `develop`, comprobando Backend y Frontend en cada integracion. La etiqueta anotada `v0.1.0` identifica el commit de cierre en `main`.

Comandos utilizados para guardar y subir la implementacion:

```bash
git status
git add .github/workflows/ci.yml backend frontend docs/SPRINT.md docs/DOCUMENTACION.md
git diff --cached --name-only
git commit -m "feat(autenticacion): implementar acceso con supabase y sesion protegida"
git push -u origin feature/s1-autenticacion
```
Confirmar antes del commit que no hay archivos `.env` reales entre los cambios preparados; `.env.example` si se versiona.
Crear un Pull Request de `feature/s1-autenticacion` hacia `develop` y comprobar ambos trabajos del CI. Despues de su integracion:
```bash
git checkout develop
git pull origin develop
git branch -d feature/s1-autenticacion
git push origin --delete feature/s1-autenticacion
```
Si GitHub ya elimino la rama remota, omitir el ultimo comando. Cerrar el sprint solo despues del Pull Request `develop` -> `main`, CI correcto y etiqueta de version, segun las reglas de Git del proyecto.

## Comandos de desarrollo
### Backend
- Instalar dependencias: `npm install`.
- Generar cliente Prisma: `npm run prisma:generate`.
- Crear migraciones: `npm run prisma:migrate`.
- Ejecutar desarrollo: `npm run start:dev`.
- Ejecutar pruebas: `npm test -- --runInBand`.
- Ejecutar pruebas HTTP sin base de datos: `npm run test:e2e -- --runInBand`.
- Verificar pacientes contra PostgreSQL real: `npm run test:db` (requiere `.env` local, transaccion revertida y comprobacion de que no quedan datos de prueba).
- Compilar: `npm run build`.
- Swagger local: `http://localhost:3000/api/docs`.
- Salud API: `GET http://localhost:3000/api/health`.

### Frontend
- Instalar dependencias: `npm install`.
- Ejecutar desarrollo: `npm run dev`.
- Ejecutar pruebas: `npm test -- --run`.
- Compilar: `npm run build`.
- URL local: `http://localhost:5173`.

## Requisitos funcionales
### autenticacion
- Permitir login y cierre de sesion con Supabase Auth.
- Mantener sesion del usuario en frontend.
- Validar JWT en backend para endpoints protegidos.
- Bloquear acceso a rutas y acciones cuando no exista sesion activa.
- Mantener el registro publico de usuarios desactivado en Supabase.

### pacientes
- Registrar pacientes con datos personales, contacto y datos administrativos.
- El formulario solicita solo nombres y apellidos obligatorios y telefono opcional, segun el alcance confirmado por el usuario. No solicita DNI, fecha de nacimiento, sexo, correo, direccion ni contacto de emergencia.
- Editar datos de pacientes existentes.
- Buscar pacientes por nombres, apellidos o telefono.
- Consultar detalle del paciente.
- Proteger el acceso con autenticacion obligatoria.

### citas
- Consultar agenda diaria y semanal.
- Reservar citas para pacientes.
- Reprogramar citas existentes.
- Cancelar citas con motivo.
- Gestionar estados de cita: programada, confirmada, atendida, cancelada y no asistio.
- Evitar cruces de horarios en la agenda.

### historias-clinicas
- Crear y consultar historia clinica por paciente.
- Registrar antecedentes, diagnosticos, notas clinicas y evoluciones.
- Gestionar odontograma.
- Registrar auditoria de cambios clinicos.
- Proteger informacion sensible con autenticacion obligatoria y RLS.

### tratamientos
- Gestionar catalogo de tratamientos.
- Registrar precios base.
- Crear presupuestos asociados a pacientes.
- Asociar tratamientos a presupuestos.
- Gestionar estados de presupuesto: borrador, enviado, aceptado, rechazado y finalizado.

### pagos
- Registrar cobros asociados a pacientes, citas, tratamientos o presupuestos.
- Consultar caja diaria.
- Generar comprobantes.
- Consultar deudas y saldos pendientes.
- Registrar anulaciones o ajustes sensibles con trazabilidad.

### inventario
- Registrar insumos dentales.
- Consultar stock disponible.
- Registrar entradas y salidas de stock.
- Alertar bajo stock.
- Mantener historial de movimientos.

### panel
- Mostrar indicadores del dia.
- Mostrar citas del dia.
- Mostrar pagos/cobros del dia.
- Mostrar alertas operativas: citas pendientes, deudas y bajo stock.

### reportes
- Generar reportes de citas, pacientes, tratamientos, pagos e inventario.
- Filtrar reportes por fecha, estado, profesional y modulo.
- Exportar reportes segun alcance definido.
- Proteger reportes con autenticacion obligatoria.

## Requisitos no funcionales
- Seguridad: autenticacion obligatoria en endpoints privados y RLS simple para usuarios autenticados.
- Privacidad: no exponer secretos ni datos sensibles fuera del backend.
- Auditoria: registrar cambios relevantes en historias clinicas y operaciones sensibles.
- Mantenibilidad: arquitectura modular por capas y separacion estricta frontend/backend.
- Escalabilidad: diseno preparado para agregar nuevos modulos sin romper contratos existentes.
- Calidad: pruebas unitarias por servicio y e2e en flujos criticos.
- Observabilidad: logs centralizados en backend para errores y eventos relevantes.
- Documentacion: endpoints documentados en Swagger.
- Usabilidad: interfaz clara para flujos frecuentes de atencion clinica y administracion.
- Disponibilidad: manejo consistente de errores y estados de carga en frontend.
- Rendimiento: busquedas y listados con paginacion o filtros cuando aplique.
- Configuracion: variables por entorno usando `.env.example` sin valores reales.

## Historias de usuario
### autenticacion
- Como usuario unico, quiero iniciar sesion para acceder al sistema de la clinica.
- Como usuario unico, quiero mantener mi sesion activa para trabajar sin iniciar sesion en cada pantalla.
- Como usuario unico, quiero acceder solo cuando mi cuenta exista en Supabase Auth.
- Como usuario autenticado, quiero cerrar sesion para proteger mi cuenta.

### pacientes
- Como usuario unico, quiero registrar pacientes para que puedan agendar citas.
- Como usuario unico, quiero buscar pacientes rapidamente para atender llamadas o visitas.
- Como usuario unico, quiero consultar los datos de un paciente para preparar su atencion.
- Como usuario unico, quiero editar datos administrativos del paciente para mantener la informacion actualizada.

### citas
- Como usuario unico, quiero reservar citas para organizar la agenda de la clinica.
- Como usuario unico, quiero reprogramar citas para atender cambios solicitados por pacientes.
- Como usuario unico, quiero cancelar citas con motivo para mantener historial operativo.
- Como usuario unico, quiero ver la agenda diaria para preparar las atenciones.
- Como usuario unico, quiero consultar la agenda completa para supervisar la operacion.

### historias-clinicas
- Como usuario unico, quiero crear y actualizar historias clinicas para documentar la atencion del paciente.
- Como usuario unico, quiero registrar evoluciones para mantener seguimiento clinico.
- Como usuario unico, quiero usar un odontograma para registrar hallazgos dentales.
- Como usuario unico, quiero auditar cambios clinicos para cumplir controles internos.
- Como usuario unico, quiero proteger informacion clinica con autenticacion y RLS.

### tratamientos
- Como usuario unico, quiero gestionar el catalogo de tratamientos para mantener precios y servicios actualizados.
- Como usuario unico, quiero crear presupuestos para proponer planes de tratamiento a pacientes.
- Como usuario unico, quiero consultar presupuestos aceptados para coordinar citas y pagos.
- Como usuario unico, quiero revisar presupuestos por estado para controlar la gestion comercial.

### pagos
- Como usuario unico, quiero registrar cobros para mantener la caja actualizada.
- Como usuario unico, quiero emitir comprobantes para entregar soporte al paciente.
- Como usuario unico, quiero consultar caja diaria para controlar ingresos.
- Como usuario unico, quiero revisar deudas para dar seguimiento financiero.
- Como usuario unico, quiero consultar el estado de pago de tratamientos cuando aplique.

### inventario
- Como usuario unico, quiero registrar insumos para controlar el inventario de la clinica.
- Como usuario unico, quiero registrar entradas y salidas para mantener stock actualizado.
- Como usuario unico, quiero consultar disponibilidad de insumos relevantes para planificar atenciones.
- Como usuario unico, quiero ver alertas de bajo stock.

### panel
- Como usuario unico, quiero ver indicadores del dia para supervisar la operacion.
- Como usuario unico, quiero ver citas del dia para organizar mi jornada.
- Como usuario unico, quiero ver citas pendientes y confirmaciones para coordinar la atencion.

### reportes
- Como usuario unico, quiero generar reportes de pagos para analizar ingresos.
- Como usuario unico, quiero generar reportes de citas para medir ocupacion.
- Como usuario unico, quiero generar reportes de inventario para controlar consumo de insumos.
- Como usuario unico, quiero consultar reportes de atenciones para revisar productividad clinica.
- Como usuario unico, quiero consultar reportes operativos para apoyar la gestion diaria.

## Modulos
### autenticacion
- Funcion: login, sesión y protección de rutas.
- Endpoint protegido: `GET /api/autenticacion/sesion`, devuelve `authUserId` y `email` del usuario verificado, con `Cache-Control: no-store`.
- Inicio y cierre de sesion mediante Supabase Auth, sin endpoint de registro publico en la aplicacion.
- Backend: valida el bearer token con `GET /auth/v1/user` de Supabase; rechaza tokens ausentes, invalidos y usuarios anonimos con `401`. Los fallos de red/configuracion retornan `503`.
- Frontend: restaura sesion, renueva tokens y verifica el acceso con el backend antes de mostrar rutas privadas. Permite reintentar un fallo de conexion y limpia la cache al cerrar o cambiar de cuenta.
- Cierre de sesion del navegador actual (`scope: local`); los JWT ya emitidos conservan su vigencia hasta expirar.
- RLS protege las consultas por la API de Supabase. Prisma usa una conexion de servidor; la autorizacion de los endpoints que utilicen Prisma se aplica con el guard global.
- Pruebas HTTP: `npm run test:e2e -- --runInBand` en backend, sin requerir base de datos ni credenciales reales.
- Diagnostico de solo lectura: `npm run auth:check` en backend (Node.js 22+). Muestra configuracion de acceso, cantidad de cuentas y estado de RLS, sin mostrar credenciales.
- Tablas: no aplica; se usa Supabase Auth sin tabla `profiles`.
- Notas: backend validara JWT emitido por Supabase Auth. El registro público debe estar desactivado en Supabase.
- Estado: terminado para la entrega `v0.1.0`, con pruebas automatizadas, validacion manual y flujo de integracion por Pull Request.

### pacientes
- Funcion: registro, datos y busqueda de pacientes.
- Endpoints protegidos: `GET /api/pacientes`, `POST /api/pacientes`, `GET /api/pacientes/:id` y `PATCH /api/pacientes/:id`.
- Listado: `q` busca por palabras en nombres, apellidos o telefono; nombres/apellidos ignoran mayusculas. `estado` acepta `todos`, `activos` e `inactivos`; `pagina` comienza en 1 y `tamanoPagina` admite de 1 a 100 (20 por defecto). Respuesta: `items`, `total`, `pagina`, `tamanoPagina` y `totalPaginas`.
- Obligatorios al crear: `nombres` y `apellidos` (hasta 100 caracteres cada uno). `telefono` es opcional y una cadena vacia se guarda como `null`.
- No se aceptan ni se exponen DNI, fecha de nacimiento, sexo, correo, direccion o contactos de emergencia. Las columnas previas del esquema permanecen para conservar informacion que ya exista; se omiten en la seleccion del repositorio. Los nuevos pacientes se guardan internamente como `SIN_DOCUMENTO`, sin numero de documento.
- Cada paciente se distingue por UUID. Se permiten homonimos; nombres y apellidos no tienen restriccion de unicidad.
- `PATCH` conserva los campos omitidos y admite `telefono: null` para limpiarlo; no acepta nombres, apellidos o estado activo nulos. `activo: false` desactiva al paciente conservando su ficha y relaciones.
- Respuestas: `400` para validaciones, `401` sin sesion valida y `404` si no existe la ficha. Los GET envian `Cache-Control: no-store`.
- Arquitectura: controller -> service -> repository -> Prisma. No se modifico el esquema inicial ni se requieren nuevas migraciones. El repositorio excluye `deleted_at` no nulo y no carga relaciones clinicas ni financieras.
- Frontend: listado y filtros en `/pacientes`, registro en `/pacientes/nuevo`, ficha en `/pacientes/:id` y edicion en `/pacientes/:id/editar`. El estado se aplica al seleccionarlo; el texto se busca automaticamente tras 300 ms sin escribir, sin boton Buscar. Ambos reinician la paginacion al cambiar el filtro. Enter permite aplicar el texto inmediatamente. Guardar una edicion vuelve al listado conservando filtros y pagina, con confirmacion de guardado. Un registro nuevo abre su ficha. Muestra estados de carga/error/vacio y permite reintentar.
- El cliente API adjunta el token de sesion. Ante `401` cierra la sesion local; la proteccion de rutas vuelve a exigir acceso. Un error de guardado conserva los datos escritos para corregirlos.
- Tablas: `pacientes`.
- Pruebas: servicios, validacion y flujo HTTP con guard real y repositorio simulado, flujos de frontend y repositorio contra PostgreSQL dentro de una transaccion revertida. El CI ejecuta pruebas unitarias, HTTP y frontend; la prueba de PostgreSQL se ejecuta explicitamente con credenciales locales.
- Estado: terminado para la entrega `v0.2.0`. El usuario confirmo el funcionamiento correcto del modulo; pruebas automatizadas y compilaciones locales aprobadas, con CI obligatorio en los Pull Requests de integracion.

#### Verificacion manual de pacientes
1. Iniciar sesion y abrir Pacientes. Consultar el listado o su estado vacio.
2. Abrir Nuevo paciente y comprobar que solo aparecen nombres, apellidos y telefono; nombres y apellidos son obligatorios.
3. Para verificar un guardado manual, utilizar un paciente autorizado por la clinica. No se insertan registros ficticios permanentes en la base compartida durante las pruebas automatizadas.
4. Abrir la ficha, editar contacto, borrar un campo opcional y comprobar que el resto de los datos se conserva. Al marcar inactivo debe conservarse la ficha y aparecer con el filtro Inactivos.
5. Escribir nombre, apellido o telefono: el listado se filtra automaticamente tras una pausa de 300 ms. Cambiar Estado aplica el filtro inmediatamente. Limpiar restablece el listado; guardar una edicion vuelve conservando busqueda, estado y pagina.
6. Los errores de guardado deben conservar los datos escritos para poder corregir o reintentar.

#### Entrega de cambios del Sprint 2
Version de entrega: `v0.2.0` (Sprint 2: pacientes). Backend, frontend y Swagger identifican esta version.

Rama de implementacion: `feature/s2-pacientes`, creada desde `develop` para el modulo completo. La entrega se integra por PR hacia `develop` y se promueve por PR de `develop` a `main`, con Backend y Frontend del CI aprobados. La etiqueta anotada `v0.2.0` identifica el commit de cierre en `main`.
```bash
git status
git add .github/workflows/ci.yml backend frontend docs/SPRINT.md docs/DOCUMENTACION.md
git diff --cached --name-only
git commit -m "feat(pacientes): agregar registro fichas edicion y busqueda"
git push -u origin feature/s2-pacientes
```
Revisar que no se preparen `.env` reales; crear PR `feature/s2-pacientes` -> `develop` y exigir Backend y Frontend aprobados. Despues del merge:
```bash
git checkout develop
git pull origin develop
git branch -d feature/s2-pacientes
git push origin --delete feature/s2-pacientes
```
El cierre formal sigue el PR `develop` -> `main`, CI aprobado y etiqueta de version de las reglas generales; no se hace push directo de cambios de codigo a esas ramas.
```bash
git checkout main
git pull origin main
git tag -a v0.2.0 -m "Sprint 2: pacientes"
git push origin v0.2.0
git checkout develop
git merge --ff-only main
git push origin develop
```

### citas
- Funcion: agenda, reserva, reprogramacion y cancelacion.
- Endpoints protegidos: `GET /api/citas?desde=ISO&hasta=ISO&estado=OPCIONAL`, `GET /api/citas/:id`, `POST /api/citas`, `PATCH /api/citas/:id/horario`, `PATCH /api/citas/:id/estado`.
- Tablas: `citas`.
- Agenda unica para un odontologo, confirmado por el usuario. Vista diaria/semanal de lunes a domingo, en America/Bogota (UTC-5), independiente de la zona del navegador. Las fechas del API deben incluir zona horaria.
- Consulta por interseccion de intervalos `[desde, hasta)`, con maximo de 7 dias. Citas de hasta 24 horas, con fin posterior al inicio; se permite registrar fechas historicas.
- Reserva y reprogramacion requieren paciente activo. Bloqueo transaccional de agenda y restriccion SQL de exclusion para impedir cruces, incluso con escrituras concurrentes. Los horarios contiguos son validos.
- Programada puede pasar a confirmada, atendida, cancelada o no asistio. Confirmada puede pasar a atendida, cancelada o no asistio. Los estados finales no se reabren ni reprograman. Atencion e inasistencia se registran a partir del inicio de la cita.
- Cancelacion con motivo obligatorio; canceladas e inasistencias liberan el horario. Las atendidas conservan su ocupacion historica.
- Los PATCH requieren `version` con el `updatedAt` recibido. Una version obsoleta produce 409: cerrar el formulario, actualizar la agenda y revisar/reabrir la cita antes de reintentar.
- Estado: implementado y probado; pendiente aceptacion manual e integracion por PR.

### historias-clinicas
- Funcion: historia clinica, odontograma y evolucion.
- Base de endpoints protegidos: `/api/historias-clinicas/:pacienteId`. `GET` consulta, `POST` crea y `PATCH` actualiza antecedentes. `POST /evoluciones` y `PATCH /evoluciones/:id` registran/corrigen evoluciones. `POST /odontograma` y `PATCH /odontograma/:id` registran/corrigen hallazgos. `GET /auditoria?pagina=1&tamanoPagina=20` consulta auditoria paginada (maximo 100 por pagina).
- Tablas: `historias_clinicas`, `evoluciones_clinicas`, `odontograma_piezas`, `auditoria_historias_clinicas`.
- Historia unica por paciente; antecedentes, alergias, medicamentos y observaciones opcionales. Un campo vacio significa sin registrar; enviar `null` permite limpiarlo conservando su valor anterior en auditoria.
- Evoluciones con diagnostico y procedimiento obligatorios, observaciones y fecha de atencion. Las correcciones requieren `version` y dejan rastro de los valores anteriores. No existen endpoints de borrado.
- Odontograma FDI confirmado por el usuario: permanentes 11-18, 21-28, 31-38 y 41-48; temporales 51-55, 61-65, 71-75 y 81-85. Vista desde el paciente frente al profesional, con derecha del paciente a la izquierda del dibujo.
- Superficies: GENERAL, MESIAL, DISTAL, VESTIBULAR, LINGUAL, PALATINA, OCLUSAL e INCISAL. Estados: SANO, CARIES, RESTAURADO, AUSENTE, FRACTURADO, ENDODONCIA, CORONA, IMPLANTE y EXTRACCION_INDICADA. Un solo registro por pieza/superficie; sin registro significa sin evaluar. Un hallazgo sano en una superficie no equivale a evaluar toda la pieza.
- Cada INSERT/UPDATE clinico genera auditoria en PostgreSQL dentro de la misma transaccion. Guarda tabla, registro, accion, valores JSON anteriores/nuevos y `auth_user_id`, obtenido del usuario verificado por el guard y transmitido con `set_config` local a la transaccion. No se aceptan identificadores de autor en el body.
- Triggers impiden borrar historias, evoluciones y piezas, y modificar/borrar auditorias. La auditoria incluye los antecedentes y notas completas; se consulta solo en rutas autenticadas con `Cache-Control: no-store`.
- RLS está activa en las tablas clínicas y `anon` no tiene permisos. **Riesgo vigente:** las políticas actuales permiten acceso a cualquier cuenta `authenticated`; todavía no existe aislamiento por lista blanca. M0 sustituirá esas políticas y reforzará el guard del backend.
- Todos los PATCH requieren `version` con el `updatedAt` del registro editado. Un 409 conserva el formulario: recargar historia y reabrir la edicion tras revisar los cambios.
- Acceso desde el menu, la ficha del paciente y las citas mediante `/historias-clinicas?pacienteId=UUID`.
- Estado: implementado y probado; pendiente aceptacion manual e integracion por PR.

### tratamientos
- Funcion: catalogo, precios y presupuestos.
- Endpoints existentes: `GET/POST/PATCH /tratamientos`, `GET/POST /presupuestos`, `GET/PATCH /presupuestos/:id` y `PATCH /presupuestos/:id/estado`.
- Tablas: `tratamientos`, `presupuestos`, `presupuesto_items`.
- Notas: presupuestos asociados a pacientes, ítems, precios históricos, descuento y estados. No existe aún plan por sesiones ni versionado de un presupuesto aprobado.
- Estado: parcial.

### pagos
- Funcion: cobros, caja, comprobantes y deudas.
- Endpoints existentes: `GET /pagos/cartera`, `GET /pagos/reporte`, `GET /pagos/reporte/detalle`, `GET /pagos/reporte/csv`, `GET/POST /pagos`, `GET /pagos/:id` y `PATCH /pagos/:id/anular`.
- Tablas: `pagos`, `comprobantes`, `caja_movimientos`.
- Notas: soporta abonos, cartera, recibo interno, anulación y caja. Métodos Yape/Plin, apertura/cierre/arqueo diario y SUNAT siguen fuera del alcance actual.
- Estado: parcial.

### inventario
- Funcion: insumos y stock.
- Endpoints existentes: `GET/POST/PATCH /inventario`, `GET /inventario/:id/movimientos` y `POST /inventario/:id/movimientos`.
- Tablas: `insumos`, `inventario_movimientos`.
- Notas: controla altas, entradas, salidas, ajustes, stock mínimo y bajo stock; no maneja lotes, vencimiento ni consumo automático clínico.
- Estado: parcial.

### panel
- Funcion: panel operativo e indicadores.
- Endpoints existentes: `GET /bi/resumen`, `GET /bi/detalle` y `GET /bi/exportar`.
- Tablas: no aplica directamente.
- Notas: consume BI y muestra indicadores, citas próximas y estados vacíos. La retícula y los accesos rápidos requieren unificación visual.
- Estado: parcial.

### reportes
- Funcion: reportes y exportaciones.
- Endpoints existentes: `GET /bi/resumen`, `GET /bi/detalle`, `GET /bi/exportar`, además de los cortes financieros `/pagos/reporte`, `/pagos/reporte/detalle` y `/pagos/reporte/csv`.
- Tablas: consultara datos de modulos existentes.
- Notas: existen BI, detalle y CSV; faltan reportes consolidados de ingresos, tratamientos más realizados e inactividad con definición final.
- Estado: parcial.

## Modelo de datos
### Convenciones generales
- Todas las tablas del dominio usaran `id` UUID como llave primaria.
- Todas las tablas principales usaran `created_at`, `updated_at` y, cuando aplique, `deleted_at` para borrado logico.
- Las relaciones usaran llaves foraneas explicitas.
- Los montos se guardaran como `decimal(12,2)`.
- Las fechas con hora se guardaran como `timestamptz`.
- Los estados se modelaran con enums controlados desde Prisma/PostgreSQL.
- Los campos sensibles se expondran solo segun permisos y RLS.

### Entidades principales
#### pacientes
- Modulo: pacientes.
- Campos: `id`, `tipo_documento`, `numero_documento`, `nombres`, `apellidos`, `fecha_nacimiento`, `sexo`, `telefono`, `email`, `direccion`, `contacto_emergencia_nombre`, `contacto_emergencia_telefono`, `activo`, `created_at`, `updated_at`, `deleted_at`.
- Relaciones: tiene citas, historia clinica, presupuestos, pagos y comprobantes.
- Notas: el formulario actual utiliza nombres, apellidos y telefono. Los campos opcionales originales se conservan en el esquema por compatibilidad; `numero_documento` sigue siendo unico junto con su tipo cuando exista, pero el modulo actual no lo solicita ni lo expone.

#### citas
- Modulo: citas.
- Campos: `id`, `paciente_id`, `fecha_inicio`, `fecha_fin`, `estado`, `motivo`, `notas`, `motivo_cancelacion`, `created_at`, `updated_at`, `deleted_at`.
- Relaciones: pertenece a un paciente.
- Notas: no debe existir cruce de horarios activos en la agenda.

#### historias_clinicas
- Modulo: historias-clinicas.
- Campos: `id`, `paciente_id`, `antecedentes_medicos`, `alergias`, `medicamentos`, `observaciones`, `created_at`, `updated_at`.
- Relaciones: pertenece a un paciente y tiene evoluciones, odontograma y auditoria.
- Notas: debe existir maximo una historia clinica activa por paciente.

#### evoluciones_clinicas
- Modulo: historias-clinicas.
- Campos: `id`, `historia_clinica_id`, `fecha`, `diagnostico`, `procedimiento`, `observaciones`, `created_at`, `updated_at`.
- Relaciones: pertenece a una historia clinica.
- Notas: los registros clinicos no se eliminan fisicamente.

#### odontograma_piezas
- Modulo: historias-clinicas.
- Campos: `id`, `historia_clinica_id`, `pieza`, `superficie`, `estado`, `observaciones`, `created_at`, `updated_at`.
- Relaciones: pertenece a una historia clinica.
- Notas: `pieza` debe respetar numeracion dental definida por la clinica.

#### auditoria_historias_clinicas
- Modulo: historias-clinicas.
- Campos: `id`, `historia_clinica_id`, `accion`, `tabla_afectada`, `registro_id`, `valor_anterior`, `valor_nuevo`, `created_at`.
- Relaciones: pertenece a una historia clinica.
- Notas: `valor_anterior` y `valor_nuevo` se guardaran como JSON.

#### tratamientos
- Modulo: tratamientos.
- Campos: `id`, `codigo`, `nombre`, `descripcion`, `precio_base`, `activo`, `created_at`, `updated_at`, `deleted_at`.
- Relaciones: puede formar parte de items de presupuesto.
- Notas: `codigo` debe ser unico.

#### presupuestos
- Modulo: tratamientos.
- Campos: `id`, `paciente_id`, `estado`, `subtotal`, `descuento`, `total`, `observaciones`, `created_at`, `updated_at`, `deleted_at`.
- Relaciones: pertenece a paciente; tiene items y puede tener pagos asociados.
- Notas: el total se calcula a partir de los items, descuento e impuestos futuros si aplican.

#### presupuesto_items
- Modulo: tratamientos.
- Campos: `id`, `presupuesto_id`, `tratamiento_id`, `cantidad`, `precio_unitario`, `subtotal`, `pieza`, `observaciones`, `created_at`, `updated_at`.
- Relaciones: pertenece a un presupuesto y a un tratamiento.
- Notas: guarda precio historico para no depender de cambios futuros del catalogo.

#### pagos
- Modulo: pagos.
- Campos: `id`, `paciente_id`, `presupuesto_id`, `monto`, `metodo_pago`, `estado`, `fecha_pago`, `referencia`, `observaciones`, `created_at`, `updated_at`.
- Relaciones: pertenece a paciente, opcionalmente a presupuesto y puede tener comprobante.
- Notas: pagos anulados conservan registro y motivo en observaciones o auditoria futura.

#### comprobantes
- Modulo: pagos.
- Campos: `id`, `pago_id`, `paciente_id`, `numero`, `tipo`, `estado`, `fecha_emision`, `monto_total`, `archivo_url`, `created_at`, `updated_at`.
- Relaciones: pertenece a pago y paciente.
- Notas: estrategia de numeracion queda pendiente para Sprint 6.

#### caja_movimientos
- Modulo: pagos.
- Campos: `id`, `tipo`, `monto`, `metodo_pago`, `pago_id`, `descripcion`, `created_at`.
- Relaciones: puede asociarse a un pago.
- Notas: registra ingresos, egresos y ajustes operativos.

#### insumos
- Modulo: inventario.
- Campos: `id`, `codigo`, `nombre`, `descripcion`, `unidad_medida`, `stock_actual`, `stock_minimo`, `activo`, `created_at`, `updated_at`, `deleted_at`.
- Relaciones: tiene movimientos de inventario.
- Notas: `stock_actual` no puede ser negativo.

#### inventario_movimientos
- Modulo: inventario.
- Campos: `id`, `insumo_id`, `tipo`, `cantidad`, `stock_anterior`, `stock_nuevo`, `motivo`, `created_at`.
- Relaciones: pertenece a un insumo.
- Notas: cada entrada o salida debe dejar trazabilidad del stock anterior y nuevo.

### Relaciones principales
- `pacientes` 1 a N `citas`.
- `pacientes` 1 a 1 `historias_clinicas`.
- `historias_clinicas` 1 a N `evoluciones_clinicas`.
- `historias_clinicas` 1 a N `odontograma_piezas`.
- `historias_clinicas` 1 a N `auditoria_historias_clinicas`.
- `pacientes` 1 a N `presupuestos`.
- `presupuestos` 1 a N `presupuesto_items`.
- `tratamientos` 1 a N `presupuesto_items`.
- `pacientes` 1 a N `pagos`.
- `presupuestos` 1 a N `pagos`.
- `pagos` 1 a 1 `comprobantes`.
- `insumos` 1 a N `inventario_movimientos`.

### Enums iniciales
- `EstadoCita`: `PROGRAMADA`, `CONFIRMADA`, `ATENDIDA`, `CANCELADA`, `NO_ASISTIO`.
- `EstadoPresupuesto`: `BORRADOR`, `ENVIADO`, `ACEPTADO`, `RECHAZADO`, `FINALIZADO`.
- `MetodoPago`: `EFECTIVO`, `TARJETA`, `TRANSFERENCIA`, `OTRO`.
- `EstadoPago`: `REGISTRADO`, `ANULADO`.
- `TipoComprobante`: `RECIBO`, `FACTURA`.
- `EstadoComprobante`: `EMITIDO`, `ANULADO`.
- `TipoMovimientoCaja`: `INGRESO`, `EGRESO`, `AJUSTE`.
- `TipoMovimientoInventario`: `ENTRADA`, `SALIDA`, `AJUSTE`.

## Configuracion tecnica inicial
### Repositorio
- Git inicializado en rama `main`.
- Estrategia definida: `main`, `develop`, `feature/*`.
- Commits esperados: convencionales (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`).

### Backend
- Proyecto NestJS configurado manualmente sin Docker.
- Estructura modular creada en `backend/src/modulos`.
- Capa comun creada en `backend/src/common`.
- Swagger configurado en `/api/docs`.
- Prefijo global configurado en `/api`.
- Validacion global configurada con `ValidationPipe`.
- CORS configurado por variable `CORS_ORIGIN`.
- Seguridad HTTP configurada con `helmet`.
- Compresion HTTP configurada con `compression`.
- Filtro global de errores creado en `HttpExceptionFilter`.
- Guard global creado para JWT de Supabase.
- Prisma configurado con `schema.prisma` y `PrismaService`.
- Endpoint publico inicial creado: `GET /api/health`.

### Frontend
- Proyecto React + TypeScript configurado con Vite.
- Router principal creado con rutas por modulo.
- Layout base creado con navegacion lateral.
- Cliente API centralizado creado en `shared/lib/apiClient.ts`.
- Cliente Supabase preparado en `shared/lib/supabaseClient.ts`.
- Features creados con los mismos nombres de negocio definidos para el proyecto.
- Catalogo central de modulos en `frontend/src/app/modules.tsx`: genera rutas privadas y menu lateral desde una sola definicion. Todo modulo nuevo sin `Page` muestra automaticamente `Pantalla en Construccion` y su descripcion.
- Modulo `panel` creado solo en frontend.

### CI
- GitHub Actions configurado en `.github/workflows/ci.yml`.
- Flujo backend: instalar dependencias, generar Prisma Client, ejecutar pruebas y compilar.
- Flujo frontend: instalar dependencias, ejecutar pruebas y compilar.

### Validación local verificada el 2026-12-13
- Backend: `npm test -- --runInBand` correcto: 10 suites, 55 pruebas.
- Backend: `npm run build` y `npm run lint` correctos.
- Frontend: `npm test -- --run` correcto: 16 archivos, 73 pruebas.
- Frontend: `npm run build` y `npm run lint` correctos; el build advierte un bundle JavaScript mayor a 500 kB.
- Backend HTTP/e2e y PostgreSQL: **No verificado en esta revisión**; se omitieron para no usar credenciales locales contra Supabase mientras la prueba de acceso queda pendiente.
- `npm audit` actual: backend 1 crítica, 15 altas, 36 moderadas y 3 bajas; frontend 3 críticas, 4 altas y 9 moderadas. Reducir las cuatro críticas es tarea transversal antes de producción.

## Reglas de datos
- El registro publico de usuarios debe permanecer desactivado en Supabase.
- El usuario operativo se crea manualmente desde el panel de Supabase.
- Si un registro anterior contiene documento, se conserva la restriccion de unicidad de `tipo_documento` y `numero_documento`. Los registros nuevos no usan documento y se identifican por UUID; se permiten nombres iguales.
- La eliminacion de pacientes sera logica mediante `deleted_at`.
- No se pueden crear citas con `fecha_fin` menor o igual a `fecha_inicio`.
- No se pueden crear o reprogramar citas que crucen horarios activos en la agenda.
- Solo citas `PROGRAMADA` o `CONFIRMADA` pueden cancelarse.
- Una cita `ATENDIDA` no debe volver a estados previos sin una decision operativa registrada.
- Cada paciente puede tener una sola historia clinica activa.
- Las evoluciones clinicas y auditorias no se eliminan fisicamente.
- Todo cambio relevante en historias clinicas debe crear un registro en `auditoria_historias_clinicas`.
- Los precios historicos de presupuestos se guardan en `presupuesto_items.precio_unitario`.
- Un presupuesto `ACEPTADO` no debe modificarse libremente; los cambios requieren nueva version o trazabilidad futura.
- Un pago no puede tener monto menor o igual a cero.
- Un pago anulado no se borra; cambia a estado `ANULADO`.
- La caja diaria se calcula desde `caja_movimientos` y pagos registrados.
- Un insumo no puede quedar con `stock_actual` negativo.
- Todo movimiento de inventario debe guardar `stock_anterior` y `stock_nuevo`.
- Los reportes respetaran autenticacion obligatoria y no saltaran RLS.

## Decisiones tecnicas
| Fecha | Decision | Motivo |
|---|---|---|
| 2026-10-12 | Trabajar por sprints y modulo por modulo. | Mantener alcance controlado, trazabilidad y entregas verificables. |
| 2026-10-12 | Separar backend y frontend como proyectos independientes. | Evitar acoplamiento y mantener responsabilidades claras. |
| 2026-10-12 | Usar Supabase Auth con validacion JWT en backend. | Delegar autenticacion en Supabase y proteger endpoints desde NestJS. |
| 13/10/2026 | Sin tabla `profiles` ni roles | El sistema lo usa una sola persona |
| 2026-10-12 | No usar Docker. | Cumplir restriccion tecnica del proyecto. |
| 2026-12-13 | `DOCUMENTACION.md` es la verdad técnica del repositorio; `docs/obsidian` concentra producto, roadmap, decisiones y mejora. | Separar estado técnico verificable de planificación de producto sin perder bitácoras históricas. |
| 2026-10-12 | Usar UUID como llave primaria en tablas del dominio. | Facilitar integracion con Supabase, seguridad y escalabilidad. |
| 2026-10-12 | Usar borrado logico en tablas operativas principales. | Conservar trazabilidad y evitar perdida accidental de informacion clinica o administrativa. |
| 2026-10-12 | Guardar precios historicos en items de presupuesto. | Evitar que cambios futuros del catalogo alteren presupuestos emitidos. |
| 2026-10-12 | Registrar auditoria obligatoria en historias clinicas. | Proteger informacion sensible y mantener trazabilidad clinica. |
| 2026-10-12 | Configurar proyectos backend y frontend independientes. | Cumplir la separacion requerida y permitir CI por proyecto. |
| 2026-10-12 | Crear script SQL inicial de RLS separado de Prisma. | Mantener las politicas de Supabase versionadas y revisables. |
| 2026-10-12 | Usar Vite para el frontend React. | Obtener una base TypeScript simple, rapida y mantenible sin Docker. |

## Historial de cambios
| Fecha | Sprint | Cambio |
|---|---|---|
| 2026-10-12 | Sprint 0 | Se definieron requisitos funcionales, requisitos no funcionales e historias de usuario por modulo. |
| 2026-10-12 | Sprint 0 | Se definio el modelo entidad-relacion inicial y las reglas de datos del sistema. |
| 2026-10-12 | Sprint 0 | Se creo la estructura base del backend NestJS, frontend React, Prisma, RLS inicial, variables de entorno, Git, CI y validaciones locales. |
| 2026-10-13 | Sprint 0 | Se completo la configuracion inicial real con Supabase, migracion Prisma, RLS inicial y validaciones locales. |
| 2026-10-13 | Fuera de sprint | Cambio de requisito antes de iniciar Sprint 1: sistema de usuario unico, sin tabla `profiles`, sin roles y con RLS simple para usuarios autenticados. |
| 2026-10-14 | Sprint 1 | Se implementaron login, sesion persistente, renovacion de token, rutas protegidas, cierre de sesion y endpoint verificado por Supabase Auth. Se agregaron pruebas HTTP y de frontend, diagnostico de solo lectura y verificacion real de RLS. Se verifico registro publico desactivado y una cuenta confirmada. Pendiente prueba manual e integracion por PR antes del cierre. |
| 2026-10-14 | Sprint 1 | El usuario confirmo la prueba real de acceso, persistencia al recargar y cierre de sesion. Pasaron 27 pruebas (1 unitaria backend, 17 HTTP backend y 9 frontend), ambas compilaciones y la revision del login en navegador. Pendiente integracion por PR y CI para cerrar formalmente el sprint. |
| 2026-10-14 | Sprint 1 | Cierre de la entrega `v0.1.0`: implementacion y documentacion en PR #2 hacia `develop`, promocion por PR de `develop` a `main`, CI requerido y etiqueta anotada sobre el commit de cierre. El siguiente sprint es pacientes. |
| 2026-10-14 | Sprint 2 | Se implementaron endpoints protegidos, registro, edicion, ficha, filtros y paginacion con nombres y apellidos obligatorios y telefono opcional, segun el alcance confirmado en la imagen del usuario. Se agregaron validaciones, Swagger y pruebas de servicios/HTTP/frontend y PostgreSQL real con rollback. Pendiente revision visual e integracion antes de cerrar. |
| 2026-10-14 | Sprint 2 | El usuario confirmo el funcionamiento correcto del modulo. Cierre de entrega `v0.2.0`: busqueda automatica tras 300 ms, estado inmediato y retorno al listado al guardar una edicion, documentacion actualizada y version alineada en backend/frontend/Swagger. Validacion: 71 pruebas locales, incluidas las pruebas de PostgreSQL real con rollback; integracion por PR con CI obligatorio. El siguiente sprint es citas. |

## Validacion y entrega de los Sprints 3 y 4 (2026-10-17)

El usuario autorizo avanzar ambos sprints y confirmo agenda para un solo odontologo y numeracion FDI. El trabajo esta en `codex/s3-s4-citas-historias`, creada desde `develop`. La migracion `20261018020000_sprints3_4_integridad_clinica` se aplico con `prisma migrate deploy` en Supabase. No hace falta ejecutar SQL manual para esta entrega. El script RLS inicial es repetible y conserva las restricciones clinicas nuevas.

Validación histórica registrada el 2026-10-17: 31 pruebas unitarias backend, 77 HTTP, 29 frontend y 2 pruebas PostgreSQL. No es el resultado actual: para la evidencia reejecutada, consultar «Validación local verificada el 2026-12-13». La verificación actual de `auth:check` informó 18 tablas con RLS; sigue pendiente demostrar el aislamiento de una segunda cuenta autenticada en M0.

### Prueba manual pendiente

1. Con backend (`npm run start:dev`) y frontend (`npm run dev`) activos, abrir http://localhost:5173 e iniciar sesion con la cuenta operativa.
2. En Citas, buscar un paciente activo y reservar una cita. Intentar otra que cruce el horario: debe rechazarse. Revisar vista semanal, reprogramacion, confirmacion y cancelacion con motivo. Las citas canceladas conservan el registro y liberan el horario.
3. Abrir la historia desde la ficha o la cita. Crear/editar antecedentes, registrar una evolucion y corregirla. En Odontograma, seleccionar pieza y superficie, registrar un hallazgo y actualizarlo.
4. Revisar Auditoria: debe mostrar cada cambio con valores anteriores y nuevos. Recargar la pagina y comprobar la persistencia.
5. Confirmar con el usuario el flujo de trabajo y la presentacion del odontograma antes de cerrar los sprints.

La aceptacion manual y la integracion por PR siguen pendientes. Se conserva la version v0.2.0 hasta preparar la entrega formal; todavia no existen etiquetas nuevas para estos sprints.

### Guardado e integracion pendientes

Desde la raiz, despues de revisar la prueba manual:

```powershell
git status
git add .github/workflows/ci.yml backend frontend docs
git diff --cached --name-only
git commit -m "feat(clinica): implementar citas e historias clinicas"
git push -u origin codex/s3-s4-citas-historias
```

Verificar que no se prepare ningun `.env` real. Crear PR `codex/s3-s4-citas-historias` -> `develop`, comprobar Backend y Frontend en CI y hacer merge tras revision. Crear despues PR `develop` -> `main` y exigir los mismos checks. La rama `codex/*` queda incluida en el CI. La entrega agrupa ambos sprints por solicitud del usuario; la version y la etiqueta se acuerdan al aceptar y cerrar la entrega.

Limpieza despues de integrar:

```powershell
git switch develop
git pull origin develop
git branch -d codex/s3-s4-citas-historias
git push origin --delete codex/s3-s4-citas-historias
```

Para etiquetar la entrega, solo despues de definir la version y del merge a main:

```powershell
git switch main
git pull origin main
$versionEntrega = Read-Host 'Version de entrega acordada (vX.Y.Z)'
git tag -a $versionEntrega -m "Sprints 3 y 4: citas e historias clinicas"
git push origin $versionEntrega
```

### Alta de modulos y pantalla de construccion

Para incorporar un modulo nuevo, agregar su definicion a `modules` en `frontend/src/app/modules.tsx` con `path`, `title`, `description` e `icon`; `label` es opcional para abreviar el nombre del menu. La ruta y el acceso del menu se generan automaticamente, dentro de la proteccion de sesion existente. Mientras no tenga `Page`, muestra el componente compartido `ModulePlaceholder` con el aviso `Pantalla en Construccion` y, debajo, una descripcion breve de su funcion futura. No es necesario crear una pagina vacia ni editar por separado el router y la navegacion.

Ejemplo:

```tsx
{ path: 'laboratorio', title: 'Laboratorio', description: 'Permitirá consultar los trabajos enviados al laboratorio.', icon: Package }
```

Cuando el modulo este implementado, importar su componente y agregar `Page: LaboratorioPage` a esa misma definicion. El contenido funcional reemplaza automaticamente el aviso. Las rutas secundarias, como formularios o detalles, se agregan en el router cuando sean necesarias.

Todos los módulos actuales tienen páginas funcionales. El aviso queda reservado para un módulo futuro que se registre en el catálogo sin componente `Page`.

## Producto, decisiones y BI

La documentación activa del producto se mantiene en la [bóveda de Obsidian](obsidian/Dental%20System%20-%20Inicio.md). Allí se registran alcance, flujos, decisiones, backlog y las reglas vigentes de BI. Panel y Reportes consumen información real registrada; no incluyen IA, predicciones ni datos de demostración.

## Uso de agenda, historia clínica y BI

El panel adopta una interfaz clínica con barra lateral azul petróleo, acentos verde azulado, indicadores, próximas citas y seguimiento. Sus tarjetas y puntos del gráfico abren registros del mismo corte de BI. La búsqueda superior abre Pacientes con el texto introducido. Los filtros Programadas/Confirmadas se aplican a las cinco próximas reservas; Agenda conserva el listado completo. La tarjeta «Próxima atención» muestra una reserva futura y no presupone que el paciente ya está en consulta. No se incorporan cifras financieras ni tratamientos de ejemplo.

El estado funcional, decisiones de apariencia y tareas siguientes se mantienen en la bóveda de Obsidian para no duplicar bitácoras históricas dentro del repositorio.

1. Iniciar sesión con la cuenta operativa. Buscar o registrar al paciente; nombres y apellidos son obligatorios, teléfono opcional. Las coincidencias por nombre o teléfono son avisos y permiten continuar si son personas distintas.
2. En Citas → Horario y bloqueos, revisar y guardar el horario real. La propuesta inicial no se aplica automáticamente. Los cambios posteriores comienzan desde mañana y se rechazan si afectan citas pendientes; resolver esas citas explícitamente antes de cambiar la disponibilidad.
3. Reservar desde la ficha o una franja libre. La cuadrícula presenta opciones cada 30 minutos; el formulario también permite elegir los inicios disponibles cada 15 minutos y ajustar la duración. Reprogramar y cambiar estado conservan versiones e historial. Cancelar requiere motivo y libera el horario; las canceladas aparecen aparte de los bloques para conservar el acceso a su detalle.
4. Abrir la historia del paciente correcto. Marcar expresamente si se revisaron alergias y medicamentos: un campo vacío sin revisión no significa ausencia reportada. Registrar evoluciones como borrador o finalizadas; un borrador no cuenta como documentación completa. Corregir una finalizada requiere motivo. Para quitar una cita asociada, seleccionar «Atención sin cita vinculada»; se conserva la auditoría.
5. En el odontograma, seleccionar dentición, pieza y superficie. Una superficie sana no evalúa las restantes. Las superficies admiten teclado con Tab y Enter/Espacio; el historial conserva los valores anteriores.
6. Consultar Panel/Reportes con inicio incluido y fin excluido en Colombia. El panel añade las cinco próximas citas programadas o confirmadas. Seleccionar tarjetas, barras o celdas para abrir el detalle; exportar ese detalle mediante CSV.

Los formularios avisan al salir con cambios sin guardar. Ante conflictos de versión, conservar lo escrito, revisar la ficha vigente y decidir cómo incorporar los cambios; no se sobrescribe automáticamente otra edición. «Recargar historia» pide confirmar el descarte y restaura los formularios.

Los indicadores reflejan estados registrados al consultar. La tasa de inasistencia usa únicamente citas ya iniciadas y abre el detalle de esas inasistencias. La ocupación cuenta la unión de intervalos reservados dentro del horario efectivo. Sin base de cálculo se muestra «Sin base de cálculo»; sin disponibilidad histórica suficiente, «No disponible». Consultar el [diccionario de indicadores activo](obsidian/04%20Tecnico/Indicadores%20BI.md) para las reglas resumidas.

Cada resumen de BI devuelve un corte común para tarjetas, gráficos, detalle y CSV. Expira a los cinco minutos o al reiniciar la API; se mantienen hasta diez cortes recientes por proceso. Un corte vencido devuelve HTTP 410 y requiere actualizar los indicadores. El detalle tiene 20 filas por página; CSV admite hasta 5000 filas y no incluye narrativas clínicas. Las consultas de resumen admiten periodos de 1 a 366 días, con un límite de 50000 filas analíticas.

### Endpoints añadidos en las mejoras

Todas las rutas usan el prefijo `/api` y requieren autenticación. Los DTO y parámetros están disponibles en `/api/docs`.

| Método | Ruta | Uso |
|---|---|---|
| GET | `/pacientes/coincidencias?q=...` | Coincidencias administrativas; máximo cinco por búsqueda |
| GET | `/pacientes/:id/resumen` | Última atención, próxima cita, historia y cantidad de citas |
| GET | `/pacientes/:id/citas` | Citas paginadas del paciente |
| GET / POST | `/agenda/configuracion` | Consultar versiones / guardar nueva disponibilidad |
| GET | `/agenda/disponibilidad?fecha=AAAA-MM-DD&duracion=30` | Disponibilidad efectiva y franjas libres; `excluir` permite consultar una reprogramación |
| POST | `/agenda/bloqueos` | Bloquear un intervalo futuro sin alterar citas existentes |
| PATCH | `/agenda/bloqueos/:id/cancelar` | Cancelar un bloqueo usando su versión |
| PATCH | `/citas/:id` | Editar motivo/notas con control de versión |
| GET | `/citas/:id/eventos` | Historial de creación y cambios |
| GET | `/historias-clinicas/:pacienteId/evoluciones` | Evoluciones paginadas por texto, fecha, pieza y estado |
| GET | `/historias-clinicas/:pacienteId/odontograma` | Hallazgos por pieza y superficie |
| GET | `/bi/resumen?desde=AAAA-MM-DD&hasta=AAAA-MM-DD` | Indicadores, comparación, series, demanda, próximas citas y corte |
| GET | `/bi/detalle?corte=UUID&metrica=nuevos&pagina=1` | Registros del mismo corte |
| GET | `/bi/exportar?corte=UUID&metrica=nuevos` | CSV de los registros del corte |

### Arranque y diagnóstico

Para ejecutar frontend y backend juntos en contenedores, seguir la [guía de Podman y Compose](PODMAN.md). Conserva PostgreSQL y autenticación en Supabase y utiliza los mismos archivos `.env` locales. Para publicar una versión, aplicar migraciones y mantener copias de seguridad, seguir [OPERACION_PRODUCCION.md](OPERACION_PRODUCCION.md).

En terminales distintas, desde la raíz del repositorio:

```powershell
npm --prefix backend run build
npm --prefix backend run start:prod
```

```powershell
npm --prefix frontend run dev
```

Abrir `http://localhost:5173`. La API usa `http://localhost:3000/api` salvo cambio explícito en la configuración local. `GET /api/health` comprueba el proceso y `GET /api/health/dependencias` comprueba PostgreSQL y Supabase Auth por separado. `npm --prefix backend run auth:check` verifica la cuenta y RLS de 18 tablas sin mostrar secretos; no sustituye las pruebas de aislamiento de segunda cuenta definidas en M0. Si aparece `ENOTFOUND`, comprobar el estado del proyecto en Supabase; si está pausado o restaurándose, esperar a que vuelva a estar disponible antes de arrancar la API.

La validación automatizada usa `npm test -- --runInBand`, `npm run test:e2e -- --runInBand` y `npm run test:db` desde backend, y `npm test -- --run` desde frontend. Las pruebas de PostgreSQL usan rollback y verifican ausencia de residuos. La aceptación manual y la integración por PR/CI siguen pendientes.

## M0: seguridad y acceso único (2026-12-15)

El trabajo de M0 quedó en `feature/sprint-0-seguridad` con la migración `20261212090000_sprint0_usuario_unico_rls`. La migración habilita RLS en las 18 tablas del dominio, crea una lista blanca de una única cuenta de Supabase Auth y usa políticas que validan esa cuenta. No modifica datos clínicos.

En el proyecto de prueba se aplicaron las seis migraciones base y M0; la matriz de 24 comprobaciones fue correcta: sin sesión recibió 401, una segunda cuenta recibió 403 por la API y no obtuvo filas por RLS, y la cuenta autorizada recibió 200 para pacientes, historias, pagos e inventario por API y acceso directo. También se ensayaron la recuperación de la lista blanca y una restauración desde `pg_dump` en un esquema aislado.

Producción recibió M0 después de un respaldo manual del esquema `public`, verificado con `pg_restore --list`. La lista blanca de producción se cargó antes de probar la aplicación. La comprobación fue local contra producción: una cuenta autorizada inició sesión y abrió Pacientes. No se publicó un proveedor remoto durante esta validación.

En el plan Free no hay respaldo automático; un respaldo manual verificado es prerrequisito de futuros cambios de producción. No se deben ejecutar operaciones de Supabase en la ventana de mantenimiento informada del 15 de diciembre entre 09:15 y 10:15. La nota operativa, el procedimiento de recuperación y el riesgo residual están en [M0 - Seguridad y acceso único](obsidian/M0%20-%20Seguridad%20y%20acceso%20%C3%BAnico.md).

El guard M0 valida tokens con `SUPABASE_AUTH_KEY`, una clave pública, y deja las claves de servicio para utilidades administrativas. Una conexión de base de datos de servidor puede eludir RLS, por lo que las URLs de PostgreSQL se mantienen exclusivamente en backend. Las utilidades administrativas que dependan de `SUPABASE_SERVICE_ROLE_KEY` deben volver a validar una clave activa antes de usarse.
