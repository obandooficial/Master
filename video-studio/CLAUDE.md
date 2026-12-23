# Cómo producir un vídeo a partir de un tema

Lee antes `README.md` (uso) y `src/modelo.ts` (campos del guion). César habla español; escribe todo en español.

## Pasos

1. Investiga el tema si contiene datos que puedan cambiar. No inventes cifras, clientes ni resultados.
2. Propón tres ganchos y elige el mejor.
3. Escribe `proyectos/<nombre>/guion.json`: guion, storyboard (una toma por idea), `promptVisual` donde haga falta B-roll, portada y copy.
4. `npm run coste -- <nombre>`. Si se va a usar un servicio de pago, dile a César el coste y espera su sí. Solo entonces usa `--autorizar-gasto`.
5. `npm run video -- <nombre>` y mira fotogramas del MP4 antes de entregarlo.
6. Di siempre qué es provisional: la voz `local` no es la de César y el avatar `foto` no mueve los labios. Nunca digas que hay vídeo si no existe el MP4.

## Guion

- Voz de César: venezolano, cercano, tuteo, directo, frases cortas que se dicen de un tirón.
- 35 a 45 segundos, unas 95 a 115 palabras. Gancho 0-3 s, problema 3-8, desarrollo 8-25, solución 25-35, llamada a la acción 35-45.
- Una toma dura de 2 a 4 segundos: de 5 a 12 palabras. Alterna el `fondo` y el encuadre del avatar.
- El avatar visible es lo que cuesta dinero. Úsalo en gancho, giro y cierre; entre un 30 % y un 40 % del vídeo.
- `titular` sustituye a los subtítulos: sus líneas deben ser exactamente lo que se dice en la toma.
- `destacar` y `cuando` son palabras sueltas del texto de esa toma. Una o dos destacadas por toma.
- `medio` deja sitio solo a `documento` y `comentario`. Los demás visuales van con el avatar `oculto`.

## Escenas con el conector de ElevenLabs

Así se hizo `no-te-rindas`. Todo ocurre en un mismo flow y se paga con los créditos de César, siempre con el coste dicho antes.

1. Narración completa con su voz clonada (`creative_generate_speech`, una toma). El resultado trae los tiempos por palabra.
2. Elige los cortes en los silencios. En el sandbox del conector (`creative_execute_sandbox`), recorta la foto en 1080x1920 para cada plano y corta el audio con `atrim`. Añade 1,3 s de silencio al último trozo.
3. Un nodo `avatar` con `heygen-avatar4` (9:16, 1080p) por plano, conectado a su imagen y a su audio. Cobra unos 303 créditos por segundo, redondeando hacia arriba. La estimación previa del conector no mira la duración y sale mucho más alta.
4. Guarda la narración en `voz.mp3`, los clips en `planos/` y pon en `inicio` el segundo exacto de cada corte.
5. Renderiza con `voz.proveedor` en `grabacion` y no subas ese cambio de `config/estudio.json`.

En `letras`, deja `arriba` en 130 o más si la palabra lleva acento, y usa palabras cuyo centro pueda quedar tapado por la cabeza: el subtítulo ya las repite.

## Límites

- La cara de César no se retoca ni se regenera. Se parte siempre de su foto.
- El repositorio es público: ni fotos, ni grabaciones, ni claves.

## Comprobar cambios en el código

`npm run tipos` y `npm test`.

## En una sesión de Claude en la nube

- La red sale por un proxy: ejecuta `NODE_USE_ENV_PROXY=1 npm run video -- <nombre>`, o las APIs fallan con ENOTFOUND.
- Con las claves guardadas como secretos de red, pon en `.env` un valor ficticio (`HEYGEN_API_KEY=lo-pone-el-proxy`): el proxy añade la clave real.
- `REMOTION_CHROME` debe apuntar al `chrome-headless-shell` de `/opt/pw-browsers`.
