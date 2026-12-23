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

## Límites

- La cara de César no se retoca ni se regenera. Se parte siempre de su foto.
- El repositorio es público: ni fotos, ni grabaciones, ni claves.

## Comprobar cambios en el código

`npm run tipos` y `npm test`.

## En una sesión de Claude en la nube

- La red sale por un proxy: ejecuta `NODE_USE_ENV_PROXY=1 npm run video -- <nombre>`, o las APIs fallan con ENOTFOUND.
- Con las claves guardadas como secretos de red, pon en `.env` un valor ficticio (`HEYGEN_API_KEY=lo-pone-el-proxy`): el proxy añade la clave real.
- `REMOTION_CHROME` debe apuntar al `chrome-headless-shell` de `/opt/pw-browsers`.
