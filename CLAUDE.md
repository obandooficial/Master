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

Flujo completo: skill `equipo-contenido`. Plan de marketing de un negocio: skill `plan-marketing`. Para tareas con muchos datos: skill `ahorro-tokens`.

## Clientes
También hago marketing para otros negocios. Cada uno tiene su carpeta en `clientes/<cliente>/` con un `CONTEXTO.md` (negocio, tono, público, reglas) que manda sobre las secciones de negocio de este archivo. Cliente nuevo: copiar `clientes/_plantilla/`.
- `clientes/mas34/` — Más 34, bar.

Guía de uso: `docs/equipo-claude.md`.

## Aprendizajes
<!-- Claude: añade aquí, en una línea cada uno, lo que aprendas que funciona o no con este negocio. -->
- No usar "masterclass" para la clase gratuita en vivo: choca con el upsell grabado de $97. Nombre en uso: "Clase en vivo: Del pendiente al sistema".
- WhatsApp: opt-in con casilla en el checkout (no basta "responde SÍ"); todo mensaje que inicia el negocio es plantilla aprobada; máx. 1 de marketing al día. No citar el "98% de apertura" (sin estudio primario).
- El filtro de 3 preguntas se copia textual de `site/high-ticket/index.html` (pregunta 1 incluye "factura y tienes equipo").
- Pendiente del dueño: unificar duración del high ticket (el sitio dice "8 a 12" y "12 semanas").
