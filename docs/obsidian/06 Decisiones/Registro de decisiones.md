---
tipo: decision
estado: activo
---

# Registro de decisiones

## ADR-001 — Usar Supabase Auth para las cuentas

**Decisión:** El frontend autentica con Supabase y el backend valida cada token en Supabase.

**Motivo:** Evita implementar y custodiar contraseñas propias; permite recuperación de acceso y control de altas desde una plataforma especializada.

**Consecuencia:** Las credenciales de infraestructura se conservan localmente en `.env`. Las credenciales de las personas usuarias nunca se copian al repositorio ni al `.env`.

## ADR-002 — Versionar las notas de producto

**Decisión:** La bóveda de Obsidian vive en `docs/obsidian` y se versiona con el código.

**Motivo:** Las especificaciones, reglas y decisiones tienen que permanecer alineadas con la implementación.

**Consecuencia:** Los ajustes personales de diseño de Obsidian se ignoran en Git.
