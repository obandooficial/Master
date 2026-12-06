---
name: equipo-contenido
description: Flujo del equipo investiga → escribe → revisa para crear cualquier pieza del sistema de ventas (guion de Reel, landing, emails/WhatsApp del nurture, anuncio, post). Úsalo cuando pidan "arma un equipo", "hazme el copy de...", "crea los emails de...", o cualquier pieza de contenido que vaya a publicarse.
---

# Equipo de contenido: investiga → escribe → revisa

## Elige el modo
- **Pieza corta o puntual** (un guion, un email, revisar una página): usa **subagentes**. Lanza `investigador`, pásale su brief a `escritor`, y el resultado a `revisor`. Tú (el principal) coordinas.
- **Proyecto grande** (secuencia completa de nurture, rehacer una landing entera, campaña de varios Reels): usa un **Agent Team** (requiere `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, ya activado en `.claude/settings.json`). Crea 3 compañeros con los roles y definiciones de `.claude/agents/` y deja que se pasen avances entre ellos.
- **Varias tareas sueltas a la vez** (p. ej. 5 variantes de gancho, cada una independiente): lánzalas como sesiones en la nube y revísalas al terminar.

## Pasos
1. **Contexto:** lee `CLAUDE.md`. Si es para un cliente, lee también `clientes/<cliente>/CONTEXTO.md` (si no existe, créalo desde `clientes/_plantilla/CONTEXTO.md` y pide los datos que falten). Negocio propio: `docs/estrategia-sistema-ventas.md`.
2. **Investigar:** el investigador entrega un brief (objetivo, público, hallazgos con fuente, ganchos, objeciones).
3. **Escribir:** el escritor produce la pieza final en el tono de `CLAUDE.md`, con placeholders `[ASÍ]` para datos reales faltantes.
4. **Revisar:** el revisor da veredicto ✅/⚠️/❌. Si hay bloqueantes, vuelve al escritor (máx. 2 rondas).
5. **Entregar:** guarda en `docs/` o `site/`, y resume al usuario qué se hizo y qué placeholders debe llenar.
6. **Aprender:** si algo funcionó especialmente bien o mal, añádelo en "Aprendizajes" de `CLAUDE.md`.
