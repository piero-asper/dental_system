---
tipo: flujo
estado: activo
---

# Flujos principales

## Acceso

1. La persona abre la aplicación e ingresa correo y contraseña.
2. El frontend inicia sesión con Supabase.
3. El frontend presenta el token al backend.
4. El backend valida el token con Supabase antes de permitir cualquier API privada.

## Atención del paciente

1. El odontólogo busca o registra al paciente.
2. Se agenda una cita o se abre la historia clínica.
3. El profesional documenta consulta, odontograma y evoluciones.
4. El tratamiento puede producir un presupuesto y movimientos de inventario.
5. Los pagos generan comprobantes y movimientos de caja.

## Reglas de calidad

- Validar los datos requeridos antes de guardar.
- Mantener la auditoría de cambios clínicos.
- No permitir que una operación financiera quede parcialmente registrada.
- Mostrar errores de conexión de manera comprensible, sin exponer detalles internos.

Ver también: [[../04 Tecnico/Arquitectura y acceso]] y [[../07 Manual/Manual operativo]].
