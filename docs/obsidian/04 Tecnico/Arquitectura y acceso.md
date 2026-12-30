---
tipo: tecnico
estado: activo
---

# Arquitectura y acceso

```text
Navegador (React/Vite)
  ├─ Supabase Auth: sesión con correo y contraseña
  └─ API /api (NestJS)
       ├─ valida cada token contra Supabase y exige el UUID autorizado
       └─ Prisma → PostgreSQL / Supabase
```

## Variables locales requeridas

| Archivo | Variables |
| --- | --- |
| `frontend/.env` | `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |
| `backend/.env` | `NODE_ENV`, `PORT`, `CORS_ORIGIN`, `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_AUTH_KEY` y, para tareas administrativas, `SUPABASE_SERVICE_ROLE_KEY` |

Las plantillas son `frontend/.env.example` y `backend/.env.example`. No añadir contraseñas de usuarios al `.env`: es un archivo de infraestructura, no un directorio de cuentas. Las contraseñas se almacenan de forma segura y hasheada en Supabase Auth.

## Diagnóstico de acceso

Desde `backend`, ejecutar `npm run auth:check`. Comprueba sin mostrar secretos:

- que frontend y backend correspondan al mismo proyecto;
- que esté cerrado el registro público;
- que esté habilitado el acceso por correo;
- que exista una única cuenta operativa confirmada;
- que RLS esté activa, sin acceso anónimo y cerrada para el único usuario autorizado. Ver [[M0 - Seguridad y acceso único]].

## Convenciones de código

- Backend: `dto → controller → service → repository`; la lógica reutilizable se extrae a `*.logic.ts`.
- Frontend: cada dominio vive en `src/features/<modulo>`; APIs compartidas en `src/shared`.
- Antes de modificar un comportamiento, crear o actualizar su prueba cercana.
