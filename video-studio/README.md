# Estudio de vídeo con avatar

Convierte un guion en un Reel, TikTok o Short terminado: voz, avatar, subtítulos palabra por palabra, animaciones, efectos, música y portada. Salida: 1080x1920, 30 fps, MP4 H.264 con audio AAC.

Para hacer un vídeo nuevo solo cambia el guion (`proyectos/<nombre>/guion.json`). Los tiempos, los cortes y los efectos se calculan a partir de la voz.

## Primer uso

Necesitas Node 22, Python 3 y FFmpeg.

```bash
cd video-studio
npm install
npm run instalar-local                          # voz provisional y sincronía, gratis (1 GB)
npm run avatar:preparar -- ruta/a/tu-foto.png   # recorta el fondo y encuadra
npm run video -- demo-sistema
```

El resultado queda en `salida/demo-sistema/`: el vídeo, la portada y el texto para Instagram.

La foto ideal es de frente, mirando a cámara, con fondo liso y al menos 1080 px de ancho. Si la imagen contiene varias vistas, añade el recorte en píxeles: `-- hoja.png 0 0 444 752`.

## Hacer un vídeo nuevo

1. Crea `proyectos/<nombre>/guion.json`. El de `demo-sistema` sirve de plantilla y `src/modelo.ts` define todos los campos.
2. `npm run coste -- <nombre>` muestra lo que costaría con cada proveedor, sin gastar nada.
3. `npm run video -- <nombre>`.

`npm run video -- <nombre> --sin-render` solo calcula voz y tiempos. Después, `npm run estudio` abre la vista previa de Remotion.

## Voz (`config/estudio.json`, `voz.proveedor`)

| Valor | Qué usa | Coste |
|---|---|---|
| `local` | Voz provisional genérica, en tu equipo. No es la tuya: sirve para probar el montaje | Gratis |
| `grabacion` | Tu voz grabada, en `proyectos/<nombre>/voz.m4a` (o wav, mp3, aac), leyendo el guion | Gratis |
| `elevenlabs` | Tu voz clonada | De pago |

## Avatar (`avatar.proveedor`)

| Valor | Qué usa | Coste |
|---|---|---|
| `foto` | Tu foto con movimiento de cámara. No mueve los labios | Gratis |
| `manual` | `proyectos/<nombre>/avatar.mp4`, hecho en cualquier herramienta con `avatar-verde.png` y el audio de la narración | Según la herramienta |
| `heygen` | HeyGen Avatar IV a partir de tu foto | De pago |
| `fal` | Kling AI Avatar en fal.ai | De pago |

El avatar se pide sobre fondo verde y se recorta en local. Solo se generan los segundos en que aparece, y nada se paga dos veces si no cambian la voz, la foto ni los ajustes.

## Escenas en un lugar real, con letras detrás

En vez de `avatar`, una toma puede llevar `escena`: un clip ya animado y con su propio fondo, guardado en `proyectos/<nombre>/planos/<plano>.mp4`. El sistema separa a la persona en tu equipo, sin coste, y coloca letras gigantes entre ella y el fondo (visual `letras`). `proyectos/no-te-rindas` es el ejemplo.

- `inicio` es el segundo de la narración en que empieza el clip. De él depende que los labios cuadren.
- `zoom`, `foco` y `golpes` mueven la cámara. Varios planos de la misma sesión dan el efecto de varias cámaras. `baja` desplaza la imagen hacia abajo cuando la cabeza no deja sitio a las letras. `despejado` borra los adornos donde acaban las letras. Las letras van por encima de la cabeza, sin tocar a la persona: detrás se comen el pelo. `cola` alarga el final.
- Una `musica.wav` (o mp3, m4a) en la carpeta del proyecto sustituye a la música sintetizada; su volumen va en `musica` dentro del guion.

## Control del gasto

Ningún servicio de pago se usa sin `--autorizar-gasto <dólares>`. Si el coste estimado supera ese límite, el proceso se detiene antes de gastar. Los precios están en `config/precios.json`, con su fuente y la fecha de consulta: revísalos de vez en cuando.

Las claves van en `.env` (copia `.env.example`), que nunca se sube. Tu foto, tus grabaciones, los planos y los vídeos tampoco se suben.

## Dónde está cada cosa

| Carpeta | Contenido |
|---|---|
| `config/` | Colores, proveedores, volúmenes y precios |
| `proyectos/` | Un guion por vídeo |
| `src/componentes/` | Avatar, escenas, subtítulos, firma, música, efectos y transiciones |
| `src/visuales/` | Recursos animados: titular, lista, cifra, documento, onda, capas 3D, cambio, tarjetas, comentario (llamada a la acción), letras detrás de la persona y B-roll |
| `scripts/` | Voz, sincronía, avatar, coste y render |

La música y los efectos se sintetizan en `scripts/audio-base.ts`, así que no tienen derechos de terceros. Remotion es gratis para particulares y empresas de hasta 3 personas ([licencia](https://www.remotion.dev/docs/license/faq)).

Si Remotion no puede descargar su navegador, indica uno ya instalado en `REMOTION_CHROME`.

## Tráiler con tus propios clips

Para montar un anuncio de estilo cine a partir de clips ya grabados o generados, sin avatar hablando:

1. Guarda los clips en `proyectos/<nombre>/material/` y la voz, la música y los efectos (MP3 o WAV, con la extensión en el nombre si es WAV) en `proyectos/<nombre>/audio/`. No se suben al repositorio.
2. Escribe `proyectos/<nombre>/trailer.json`. Usa `proyectos/el-poder-de-un-sistema/trailer.json` como modelo: escenas y su ritmo, frases de la voz, textos, música y efectos, todo en segundos.
3. `npm run trailer -- <nombre>`. El vídeo queda en `salida/<nombre>.mp4`. Con `--sin-planos` se reutilizan los planos ya preparados cuando solo cambian textos o sonido.

Para poner una imagen final con el texto integrado, guárdala en `material/` y escribe su nombre en `cta.imagen`.

Necesita Python 3 con `numpy` y FFmpeg.
