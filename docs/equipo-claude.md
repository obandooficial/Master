# Tu equipo de Claude — guía rápida

Montado a partir del carrusel "Claude ya trabaja en equipo". Todo está en el repo, así que funciona en cualquier sesión de Claude Code (local o en la nube) que abra esta carpeta.

## Qué se instaló

| Idea del carrusel | Dónde quedó |
|---|---|
| Uno investiga, uno escribe, uno revisa | `.claude/agents/investigador.md`, `escritor.md`, `revisor.md` |
| Activar Agent Teams | `.claude/settings.json` → `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` |
| Gasta menos tokens / guarda lo que funcionó como SKILL.md | `.claude/skills/ahorro-tokens/SKILL.md` |
| Flujo del equipo como skill reutilizable | `.claude/skills/equipo-contenido/SKILL.md` |
| Tienda de plugins de Anthropic | `.claude/settings.json` → `extraKnownMarketplaces` (`anthropics/skills`) |
| Primero contexto (CLAUDE.md + memoria) | `CLAUDE.md` (con sección "Aprendizajes" que Claude va llenando) |

## Cómo usarlo

**1. Llena tu contexto.** Abre `CLAUDE.md` y reemplaza todo lo que está entre `[CORCHETES]`. Es lo que más mejora los resultados.

**2. Elige el modo según la tarea:**

- **Subagentes** — para algo puntual. Ejemplo:
  > «Usa al investigador, al escritor y al revisor para hacer 3 guiones de Reel del IA CEO OS.»
- **Agent Teams** — para proyectos grandes donde se tienen que hablar entre ellos. Ejemplo:
  > «Arma un equipo: uno investiga, uno escribe y uno revisa. Rehagan completa la secuencia de nurture de 7 días.»
- **En la nube** — tareas sueltas en paralelo (como esta sesión). Lanza varias y revisa al terminar.

**3. Instala skills oficiales (opcional).** En Claude Code:
```
/plugin marketplace add anthropics/skills
```
(Ya queda sugerido por `settings.json`, así que Claude Code te ofrecerá añadirlo al confiar en la carpeta.) Luego `/plugin` para instalar uno, adáptalo a tu negocio y pruébalo.

## Notas
- Agent Teams es una función **experimental** de Claude Code: puede cambiar de nombre o comportamiento. Si no aparece, actualiza Claude Code.
- La cifra de "150,000 → 2,000 tokens" del carrusel viene de un artículo de Anthropic sobre ejecutar código con MCP; el ahorro real depende de la tarea.
- **Memoria:** Claude Code también tiene memoria automática por usuario (fuera del repo). La sección "Aprendizajes" de `CLAUDE.md` es la versión compartida, que viaja con el proyecto.
- Regla de oro: más skills no arreglan que Claude no conozca tu negocio. Mantén solo las que de verdad usas.
