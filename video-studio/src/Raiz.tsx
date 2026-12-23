import { Composition, Still, staticFile, type CalculateMetadataFunction } from "remotion";
import { fuentes } from "./estilo.ts";
import { ALTO, ANCHO, FPS, type Montaje, type PropsVideo } from "./modelo.ts";
import { Portada } from "./Portada.tsx";
import { trailerSchema, type PropsTrailer } from "./trailer/modelo.ts";
import { Trailer } from "./trailer/Trailer.tsx";
import { Video } from "./Video.tsx";

const cargar: CalculateMetadataFunction<PropsVideo> = async ({ props, abortSignal }) => {
  await fuentes;
  const r = await fetch(staticFile(`generado/${props.slug}/montaje.json`), { signal: abortSignal });
  if (!r.ok) throw new Error(`Falta el montaje de "${props.slug}". Ejecuta: npm run video -- ${props.slug} --sin-render`);
  const montaje = (await r.json()) as Montaje;
  return { durationInFrames: Math.round(montaje.duracion * FPS), props: { ...props, montaje } };
};

const cargarTrailer: CalculateMetadataFunction<PropsTrailer> = async ({ props, abortSignal }) => {
  await fuentes;
  const r = await fetch(staticFile(`generado/${props.slug}/trailer.json`), { signal: abortSignal });
  if (!r.ok) throw new Error(`Falta preparar "${props.slug}". Ejecuta: npm run trailer -- ${props.slug}`);
  const datos = trailerSchema.parse(await r.json());
  return { durationInFrames: Math.round(datos.duracion * FPS), props: { ...props, datos } };
};

const comun = { width: ANCHO, height: ALTO, defaultProps: { slug: "demo-sistema" }, calculateMetadata: cargar };

export const Raiz: React.FC = () => (
  <>
    <Composition id="Video" component={Video} fps={FPS} durationInFrames={FPS} {...comun} />
    <Composition
      id="Trailer"
      component={Trailer}
      fps={FPS}
      durationInFrames={FPS}
      width={ANCHO}
      height={ALTO}
      defaultProps={{ slug: "el-poder-de-un-sistema" }}
      calculateMetadata={cargarTrailer}
    />
    <Still id="Portada" component={Portada} {...comun} />
  </>
);
