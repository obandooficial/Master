# CLAUDE.md

> Primero contexto, luego skills. Este archivo le dice a Claude quién eres, tu negocio, tu tono y tus reglas. Rellena lo que está entre `[CORCHETES]`.

## Quién soy
- **Nombre / marca:** [TU NOMBRE] · [TU MARCA]
- **Qué hago:** ayudo a dueños de negocio a implementar IA en su marketing y ventas.
- **Mercado:** LatAm, en español. [Ajusta país/región si aplica]
- **Redes principales:** Instagram / TikTok (Reels) · [@TU_USUARIO]

## Mi negocio
Sistema de ventas de dos niveles (detalle en `docs/estrategia-sistema-ventas.md`):
- **Low ticket:** "IA CEO OS" — vault de prompts, GPTs y plantillas. $27 (+ order bump $17, upsell $97). Landing: `site/low-ticket/`.
- **High ticket:** "Implementación IA para tu Negocio" — programa de 8–12 semanas, $2,500 o 3×$950. Se vende con aplicación + llamada. Landing: `site/high-ticket/`.
- **Funnel:** Reel → checkout → nurture 7 días (email + WhatsApp) → masterclass → aplicación → llamada.

## Mi tono
- Directo, cercano, de "tú". Frases cortas.
- Autoridad sin arrogancia: muestro, no presumo.
- Nada de jerga técnica innecesaria; si uso un término de IA, lo explico en una línea.
- [Agrega palabras o expresiones que usas / que nunca usas]

## Reglas
- **Nunca inventar** testimonios, cifras, resultados ni credenciales. Usa `[PLACEHOLDER]` si falta el dato.
- Low ticket = botón **"Comprar"**. High ticket = botón **"Aplicar"** (nunca venta directa).
- Todo el contenido en español.
- Antes de publicar algo, pasa por el `revisor`.

## Mi equipo de Claude
Definido en `.claude/agents/`:
- `investigador` — reúne datos y entrega un brief.
- `escritor` — convierte el brief en copy final y edita `site/` o `docs/`.
- `revisor` — revisa y reporta (no edita).

Flujo completo: skill `equipo-contenido`. Para tareas con muchos datos: skill `ahorro-tokens`.
Guía de uso: `docs/equipo-claude.md`.

## Aprendizajes
<!-- Claude: añade aquí, en una línea cada uno, lo que aprendas que funciona o no con este negocio. -->
