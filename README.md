# Sistema de Ventas: Low Ticket → High Ticket

Sistema de ventas de dos niveles para el nicho de IA/marketing, inspirado en el modelo de venta directa por redes sociales (Reel → checkout → nurture → oferta de alto valor).

## Contenido

- **[`docs/estrategia-sistema-ventas.md`](docs/estrategia-sistema-ventas.md)** — estrategia completa: escalera de valor, ofertas, funnel, copy de anuncio y checklist de lanzamiento.
- **`site/low-ticket/`** — landing page del producto de bajo costo ("IA CEO OS", $27).
- **`site/high-ticket/`** — landing page del programa de mentoría de alto valor (aplicación + llamada de ventas).
- **`site/assets/style.css`** — hoja de estilos compartida entre ambas landing pages.
- **[`video-studio/`](video-studio/README.md)** — sistema que convierte un guion en un vídeo vertical con avatar, voz, subtítulos y música (Remotion).

## Ver las landing pages localmente

```bash
cd site
python3 -m http.server 8000
```

Luego abre `http://localhost:8000/low-ticket/` y `http://localhost:8000/high-ticket/`.

## Antes de publicar

Ambas páginas usan textos placeholder (marca, testimonios, precios). Reemplázalos por información real antes de lanzar tráfico pagado, y conecta:

- El botón "Comprar" del low-ticket a un checkout real (Stripe, Hotmart, ThriveCart, etc.)
- El formulario de aplicación del high-ticket a tu CRM o a Calendly
