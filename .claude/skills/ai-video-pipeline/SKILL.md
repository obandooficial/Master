---
name: ai-video-pipeline
description: Pipeline de producción de video con IA de César — HeyGen (avatar clonado), Higgsfield (B-roll cinemático, animación de logos), Suno (música), CapCut/Premiere (edición final). Usa este skill SIEMPRE que se pida generar un video con avatar, animar un logo, crear B-roll, clonar voz, hacer un video de marketing con IA, o cuando se mencione HeyGen, Higgsfield, Seedance, Suno o "mi avatar en video".
---

# Pipeline de Video con IA

## IDs de producción (usar siempre estos, no pedir de nuevo)
- **HeyGen — engine:** Avatar V
- **HeyGen — avatar group:** `3218a52c70df4a749e3e19077f5ab025`
- **HeyGen — voz clonada:** `78393216f0954828b0c622655b4580b1`
- **Looks confirmados:** serie beige (suéter beige, coherente con el avatar oficial de marca).

## Flujo estándar por tipo de pieza
### Reel hablado con avatar
1. Guion según skill `reels-virales-ig` (máx. 80–90 palabras / 30s).
2. Generar en HeyGen con avatar group + voz clonada arriba. Look beige salvo indicación contraria.
3. B-roll de apoyo en Higgsfield (cinemático, coherente con paleta rojo/negro/crema cuando aplique).
4. Ensamble final en CapCut: cortes cada 1.5–3s, subtítulos estilo marca, hook visual en el primer frame.

### Animación de logos (clientes)
Higgsfield / Seedance 2.0. Precedentes: Talleres JF Car Services, Con Tuti. Entregar en el aspect ratio del uso final (9:16 para reels, 1:1 para perfil).

### Música
Suno con prompt detallado (género, BPM, mood, idioma, estructura). Precedente: canción completa para Con Tuti.

## Reglas
- El guion SIEMPRE va antes que la generación. Nunca generar video con guion improvisado.
- Verificar el costo en créditos antes de generar cuando la herramienta lo permita (get_cost).
- El avatar y la voz clonada son solo para contenido de César o autorizado por él; nunca para suplantar a terceros.
- Si un cliente pide avatar propio, el flujo es: consentimiento → footage/fotos → crear avatar nuevo, nunca reutilizar los IDs de César.
- Output final siempre como archivo descargable o link de la plataforma, con nota de qué falta por hacer en CapCut (subtítulos, color, música).
