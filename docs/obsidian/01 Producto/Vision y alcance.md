---
tipo: producto
estado: activo
---

# Visión y alcance

Dental System centraliza la atención clínica y la operación de una clínica dental, con historial trazable y datos financieros consistentes.

## Usuario

| Usuario | Necesidad principal |
| --- | --- |
| Odontólogo único autorizado | Gestionar la clínica, atención, pagos, inventario e indicadores desde una sola cuenta protegida. |

## Módulos incluidos

1. Pacientes e historia clínica.
2. Agenda y citas.
3. Odontograma, evoluciones y auditoría clínica.
4. Tratamientos, presupuestos e inventario.
5. Pagos, comprobantes, caja e indicadores BI.

## Límites actuales

- El inicio de sesión depende de Supabase Auth.
- Las cuentas no se crean desde el navegador: las administra el responsable del sistema en Supabase.
- No se deben guardar secretos ni información identificable real de pacientes en documentación, ejemplos o pruebas.
