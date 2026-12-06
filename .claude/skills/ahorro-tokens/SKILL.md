---
name: ahorro-tokens
description: Cómo trabajar con muchas herramientas, archivos o datos sin gastar contexto. Úsalo cuando una tarea implique procesar muchos archivos, datos grandes (CSVs, exports de ads, listas de leads) o repetir una operación mecánica.
---

# Ahorro de tokens

1. **No cargues todo.** Mira primero qué hay (`ls`, `Glob`, `Grep`) y abre solo los archivos o herramientas que la tarea necesita.
2. **Escribe un mini programa.** Si hay que filtrar, contar, transformar o cruzar datos, escribe un script corto (Python o bash) que haga el trabajo y devuelva **solo el resultado** — no leas el dataset completo en el contexto.
3. **Delega lo ruidoso.** Búsquedas amplias o lecturas largas van a un subagente (`investigador`) que regresa un resumen.
4. **Guarda lo que funcionó.** Si un script o flujo resolvió algo que se va a repetir, conviértelo en una skill nueva en `.claude/skills/<nombre>/SKILL.md` (con el script al lado) para la próxima vez.
