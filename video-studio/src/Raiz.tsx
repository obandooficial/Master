import { Composition, Still, staticFile, type CalculateMetadataFunction } from "remotion";
import { fuentes } from "./estilo.ts";
import { ALTO, ANCHO, FPS, type Montaje, type PropsVideo } from "./modelo.ts";
import { Portada } from "./Portada.tsx";
import { Video } from "./Video.tsx";


const cargar: CalculateMetadataFunction<PropsVideo> = async ({ props, abortSignal }) => {
  await fuentes;
  const r = await fetch(staticFile(`generado/${props.slug}/montaje.json`), { signal: abortSignal });
  if (!r.ok) throw new Error(`Falta el montaje de "${props.slug}". Ejecuta: npm run video -- ${props.slug} --sin-render`);
  const montaje = (await r.json()) as Montaje;
  return { durationInFrames: Math.round(montaje.duracion * FPS), props: { ...props, montaje } };
};

const comun = { width: ANCHO, height: ALTO, defaultProps: { slug: "demo-sistema" }, calculateMetadata: cargar };

export const Raiz: React.FC = () => (
  <>
    <Composition id="Video" component={Video} fps={FPS} durationInFrames={FPS} {...comun} />
    <Still id="Portada" component={Portada} {...comun} />
  </>
);
