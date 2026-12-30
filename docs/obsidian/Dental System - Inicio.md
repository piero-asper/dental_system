---
tipo: inicio
estado: activo
---

# Dental System

Base de conocimiento del sistema de gestión dental. Esta bóveda vive dentro del repositorio para que sus definiciones evolucionen junto al código.

## Navegación

- [[01 Producto/Vision y alcance]]
- [[01 Producto/Plan de producto clínico]]
- [[01 Producto/Matriz de estado actual]]
- [[01 Producto/Sprints/M0 - Seguridad y base]]
- [[01 Producto/Sprints/M1 - Ficha del paciente y anamnesis]]
- [[01 Producto/Sprints/M2 - Odontograma y evolución clínica]]
- [[01 Producto/Sprints/M3 - Plan de tratamiento, presupuesto y pagos|M3 — Partes 3A y 3B]]
- [[01 Producto/Sprints/M4 - Agenda, estados y panel del día|M4 — Partes 4A y 4B]]
- [[01 Producto/Sprints/M5 - Inventario por lote y consumo]]
- [[01 Producto/Sprints/M6 - Imágenes, consentimientos, recetas y auditoría]]
- [[01 Producto/Sprints/M7 - Reportes e integraciones]]
- [[02 Flujos/Flujos principales]]
- [[03 Datos/Modelo de datos]]
- [[04 Tecnico/Arquitectura y acceso]]
- [[04 Tecnico/Sistema de diseño]]
- [[05 Backlog/Backlog del producto]]
- [[06 Decisiones/Registro de decisiones]]
- [[07 Manual/Manual operativo]]
- [[08 Plantillas/Plantilla de funcionalidad]]

## Estado verificado — 2026-12-30

- Frontend: React + Vite; backend: NestJS + Prisma.
- Acceso: Supabase Auth con correo y contraseña; la creación pública de cuentas está desactivada.
- La API y las políticas RLS de las 18 tablas de dominio autorizan únicamente la cuenta confirmada que figura en la lista blanca. La cuenta anterior se conserva en Supabase Auth sin acceso a los datos. Ver [[M0 - Seguridad y acceso único]].
- Módulos actuales: pacientes, citas, historias clínicas, agenda, tratamientos, inventario, pagos y BI.

## Fuentes técnicas existentes

- [[../DOCUMENTACION|Documentación general]]
- [[../GUIA_FLUJOS|Guía de flujos existente]]
- [[04 Tecnico/Indicadores BI]]

> [!warning]
> Nunca escribir contraseñas, tokens, URLs privadas o datos clínicos reales en estas notas. Los secretos solo existen en archivos `.env` locales y las cuentas se administran en Supabase Auth.
