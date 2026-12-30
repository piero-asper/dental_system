---
tipo: diseno
estado: activo
---

# Sistema de diseño

Este documento es la referencia obligatoria para que cada pantalla de Dental System se perciba como parte del mismo producto.

## Principio visual

Interfaz clínica sobria y ordenada: una sola retícula, superficies blancas, textos legibles, bordes discretos y cero decoración innecesaria. No usar degradados, sombras llamativas, tarjetas flotantes ni tamaños arbitrarios para diferenciar módulos.

## Paleta vigente

| Uso | Valor |
| --- | --- |
| Barra lateral | `#064B46` |
| Acción principal | `#08786D` |
| Fondo de aplicación | `#F6F8F8` |
| Superficie | `#FFFFFF` |
| Borde | `#D9E4E2` |
| Texto principal | `#123834` |
| Texto secundario | `#58716F` |
| Foco/acento | `#42D7B4` |

## Medidas y distribución

| Elemento | Regla |
| --- | --- |
| Área de contenido | Máximo `1280px`, centrada dentro del área principal. |
| Espacio entre bloques | `20px`. |
| Paneles y tarjetas | Radio `16px`, fondo blanco y borde de `1px`; sin sombra decorativa. |
| Controles | Altura mínima `46px`, radio `10px`. |
| Tablas | Cabecera de `54px`; celdas con `17px 24px` de relleno. |
| Cabecera de módulo | Mínimo `126px`, título, descripción y acción alineada al borde inferior. |
| Tarjetas de resumen | Misma altura mínima de `128px` y tres columnas en escritorio. |

## Patrones de página

1. **Listado:** cabecera → filtros → tabla o estado vacío.
2. **Formulario:** cabecera → formulario agrupado → acciones al final.
3. **Dashboard:** cabecera → tres métricas iguales → área de trabajo con agenda principal y seguimiento lateral.
4. **Móvil:** una sola columna; ninguna acción ni control debe desbordar el panel.

## Iconos

Usar Lucide solo para reforzar una acción: búsqueda, crear, editar, ver, agenda, historial, pago o inventario. Un icono nunca reemplaza un texto esencial y las acciones equivalentes usan el mismo icono en todos los módulos.

Al crear o cambiar una pantalla, verificar este documento antes de añadir CSS específico.
