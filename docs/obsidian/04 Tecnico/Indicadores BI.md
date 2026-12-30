---
tipo: tecnico
estado: activo
---

# Indicadores BI

Panel y Reportes muestran información registrada, no proyecciones ni datos de ejemplo.

| Indicador | Regla resumida |
| --- | --- |
| Atenciones realizadas | Citas atendidas en el periodo consultado. |
| Evoluciones pendientes | Atenciones que aún requieren registro clínico. |
| Inasistencias | Citas marcadas explícitamente como no asistidas. |
| Historias por abrir | Pacientes activos sin historia clínica. |

## Reglas del reporte

- La fecha inicial es inclusiva y la fecha final es exclusiva, en horario de Colombia.
- El resumen, detalle y CSV usan el mismo corte temporal; vence tras cinco minutos o al reiniciar la API.
- El detalle se pagina y CSV no incluye narrativas clínicas.
- Las fórmulas, límites y contratos vigentes se verifican en Swagger (`/api/docs`) y en las pruebas del módulo BI.
