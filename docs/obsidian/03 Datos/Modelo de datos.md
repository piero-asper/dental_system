---
tipo: datos
estado: activo
---

# Modelo de datos

La fuente de verdad del esquema es [`backend/prisma/schema.prisma`](../../backend/prisma/schema.prisma).

## Entidades de dominio

| Área | Entidades principales |
| --- | --- |
| Pacientes | Pacientes, historias clínicas, evoluciones, odontograma, auditoría. |
| Agenda | Citas, bloqueos, versiones de agenda y eventos de cita. |
| Tratamientos | Tratamientos, presupuestos e ítems de presupuesto. |
| Finanzas | Pagos, comprobantes, movimientos de caja y secuencias. |
| Inventario | Insumos y movimientos de inventario. |

## Protección de datos

- RLS está activo para las tablas del dominio.
- La identidad anónima no tiene permisos sobre dichas tablas.
- **Riesgo vigente:** las políticas actuales permiten lectura clínica a cualquier usuario autenticado. Deben cerrarse para el único `authUserId` autorizado antes de ampliar datos sensibles; ver [[01 Producto/Plan de producto clínico]].
- Las escrituras clínicas y financieras sensibles ocurren mediante el backend autenticado.
- Los cambios clínicos se auditan; no borrar auditorías como mecanismo de corrección.

Al cambiar el modelo, actualizar primero Prisma y su migración; después adaptar DTOs, repositorios, servicios, API, pruebas y esta nota.
