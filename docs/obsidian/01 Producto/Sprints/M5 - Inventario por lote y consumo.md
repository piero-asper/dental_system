---
tipo: sprint
numero: 5
estado: parcial
prioridad: media
esfuerzo: L
actualizado: 2026-12-12
---

# M5 — Inventario por lote y consumo

> **Estado: Parcial.** Ya existen insumos, stock actual/mínimo, kardex de entradas/salidas/ajustes y alerta de bajo stock. Faltan lotes, vencimiento, FEFO, proveedor/categoría, receta y consumo automático desde evolución finalizada.

## Objetivo

Gestionar inventario por lote y vencimiento, calcular indicadores globales y descontar insumos de manera atómica al finalizar una evolución vinculada a tratamiento.

## Historias de usuario

- Como **odontólogo**, quiero registrar insumos por lote, vencimiento, proveedor y categoría, para saber qué material puedo usar.
- Como **odontólogo**, quiero aplicar salida por vencimiento más próximo, para reducir pérdidas por caducidad.
- Como **odontólogo**, quiero ver stock bajo, vencimiento próximo y valor global, para anticipar compras.
- Como **odontólogo**, quiero descontar la receta de insumos al finalizar un tratamiento, para que el kardex refleje el consumo real.

## Qué ya existe y qué falta

| Área | Evidencia verificada | Falta |
| --- | --- | --- |
| Insumo | `Insumo` tiene código, nombre, unidad, stock actual/mínimo y activo. | Lote, vencimiento, proveedor, categoría, costo y valor. |
| Kardex | `InventarioMovimiento` registra entrada, salida/ajuste, stock anterior/nuevo y motivo; escritura es transaccional. | Movimiento por lote, costo, vínculo clínico y salida FEFO. |
| Bajo stock | API tiene filtro `bajo`. | Indicadores globales, vencimiento próximo y semáforo. |
| Consumo clínico | No se verificó receta de insumos ni vínculo con evolución/tratamiento. | Implementación completa. |

## Tablas, entidades y migración

| Entidad | Cambio y relación |
| --- | --- |
| `insumos` | Mantener catálogo; categoría/proveedor se normalizan o referencian según decisión de implementación. Stock agregado se deriva de lotes tras migración. |
| `insumo_lotes` | Nueva N:1 con insumo: código de lote, vencimiento opcional, costo unitario, stock actual, stock mínimo opcional y fechas. |
| `proveedores` / `categorias_insumo` | Nuevas tablas de catálogo; categorías iniciales anestesia, resinas, endodoncia y descartables. |
| `inventario_movimientos` | Añadir `loteId`, costo/vínculo a evolución y tipo de consumo; conservar movimientos históricos. |
| `tratamiento_insumos` | Receta N:1 con tratamiento e insumo, cantidad y unidad. |
| `consumos_clinicos` | Registra evolución finalizada, receta aplicada, lote/salida y reversión; impide doble consumo. |

Migración: crear por cada insumo existente un lote de apertura con stock igual a `stockActual`, vencimiento desconocido y costo nulo; conservar stock/movimientos originales y reconciliar antes de usar FEFO. Reversión: si no hay movimientos nuevos, retirar tablas/campos aditivos; si ya existen, volver a interfaz previa y conservar lotes/consumos. No borrar kardex; restaurar respaldo solo ante corrupción.

## API y RLS

- Aplicar la lista blanca/RLS cerrada de M0 a lotes, recetas y consumos; el estado actual no las tiene cerradas por usuario.
- Entrada, salida y ajuste funcionan por transacción y bloquean lotes seleccionados por FEFO: vencimiento más cercano primero; lotes sin vencimiento se usan al final y quedan señalados.
- Finalizar evolución con receta inicia una transacción: verifica estado, selecciona lotes, descuenta, registra kardex/consumo y confirma evolución. Si falta stock, bloquea el cierre y muestra faltantes; no realiza salida parcial automática. Un ajuste excepcional exige motivo y auditoría.
- Revertir un consumo solo mediante evento inverso auditado, no modificando el movimiento original.

## Diseño de pantallas

- Inventario muestra KPIs globales: total de insumos, valor de inventario, stock bajo y por vencer; reemplaza textos «en esta página».
- Tabla por insumo/lote con semáforo accesible: rojo «bajo mínimo», amarillo «vence en 30 días», texto e icono además de color.
- Detalle de insumo muestra lotes, FEFO sugerido, kardex y receta asociada.
- Cierre de evolución muestra consumo propuesto, faltantes y confirmación antes de descontar.

## Criterios de aceptación medibles

1. Cada lote registra lote, vencimiento, proveedor, categoría, unidad y costo cuando corresponda.
2. Salida automática consume primero el lote con vencimiento próximo; no usa vencido salvo ajuste explícito auditado.
3. KPIs son globales y semáforo indica bajo mínimo/vencimiento ≤30 días con texto accesible.
4. Finalizar evolución con receta descuenta todos los lotes y crea kardex/consumo en una transacción; si falta stock, no se finaliza ni se descuenta parcialmente.
5. Reversión de consumo crea movimiento inverso y conserva el original.
6. Existencias agregadas históricas coinciden con lotes de apertura después de migración.
7. API/RLS niegan lotes, recetas y consumos a segunda cuenta o sesión ausente.

## Dependencias, riesgos y plan de reversión

Depende de M2 para cierre clínico y M3 para tratamiento ejecutable. Riesgos: lote inicial incorrecto, consumo doble, carrera de stock y vencimiento no registrado. Mitigar con conciliación, clave única de consumo por evolución/receta, bloqueos transaccionales y pruebas de concurrencia. Revertir mediante eventos inversos/auditoría o aplicación previa, sin borrar kardex.

## Entregables

1. Lotes, proveedor, categoría, receta y consumo clínico.
2. Kardex por lote, FEFO, semáforo y KPIs globales.
3. Migración reconciliada de existencias actuales y reversión auditada.
4. Pruebas atómicas de consumo, faltante, concurrencia y RLS.
