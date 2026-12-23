import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { marca } from "../estilo.ts";
import { FPS } from "../modelo.ts";
import { Destellos, Particulas } from "./Atmosfera.tsx";
import type { DatosTrailer, PropsTrailer } from "./modelo.ts";
import { avance, CINE, Textos } from "./Textos.tsx";

const limites = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Lo que se solapa el cierre con la última escena, en segundos. */
const FUNDIDO = 0.5;

const Sacudida: React.FC<{ golpes: DatosTrailer["sacudidas"]; children: React.ReactNode }> = ({ golpes, children }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fuerza = golpes.reduce((s, g) => (t >= g.en && t < g.en + 0.5 ? s + g.fuerza * (1 - (t - g.en) / 0.5) ** 2 : s), 0);
  const dx = (random(`x${frame}`) * 2 - 1) * fuerza;
  const dy = (random(`y${frame}`) * 2 - 1) * fuerza;
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${1 + fuerza * 0.0022})` }}>{children}</AbsoluteFill>;
};

const Cta: React.FC<{ slug: string; datos: DatosTrailer }> = ({ slug, datos }) => {
  const { cta, duracion } = datos;
  const t = useCurrentFrame() / FPS;
  const entra = interpolate(t, [cta.ini - FUNDIDO / 2, cta.ini + FUNDIDO / 2], [0, 1], limites);
  const zoom = interpolate(t, [cta.ini, duracion], [1, 1.06], limites);
  const golpe = avance(t, cta.golpe - 0.03, 0.35);
  const [antes, clave, despues] = cta.lineas;
  const linea = (ini: number) => ({ opacity: avance(t, ini, 0.4), transform: `translateY(${(1 - avance(t, ini, 0.4)) * 26}px)` });
  return (
    <AbsoluteFill style={{ opacity: entra, background: marca.negro }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Img src={staticFile(`generado/${slug}/${cta.imagen ?? "cierre.png"}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {cta.imagen === null && (
          <>
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,10,0) 30%, rgba(10,10,10,0.82) 52%, rgba(10,10,10,0.94) 100%)" }} />
            <AbsoluteFill style={{ top: 1010, height: "auto", alignItems: "center", fontFamily: CINE, color: marca.crema, lineHeight: 1.1 }}>
              <div style={{ fontSize: 88, ...linea(cta.ini + 0.1) }}>{antes}</div>
              <div
                style={{
                  fontSize: 268,
                  color: marca.rojo,
                  opacity: avance(t, cta.ini + 0.2, 0.4),
                  transform: `scale(${1 + 0.1 * Math.sin(Math.PI * golpe)})`,
                  textShadow: `0 0 ${30 + 60 * Math.sin(Math.PI * golpe)}px rgba(255,34,0,${0.3 + 0.5 * Math.sin(Math.PI * golpe)})`,
                }}
              >
                {clave}
              </div>
              <div style={{ fontSize: 88, ...linea(cta.ini + 0.3) }}>{despues}</div>
            </AbsoluteFill>
          </>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Trailer: React.FC<PropsTrailer> = ({ slug, datos }) => {
  const frame = useCurrentFrame();
  if (!datos) return null;
  const t = frame / FPS;
  const ruta = (f: string) => staticFile(`generado/${slug}/${f}`);
  const ultima = datos.escenas.at(-1)!;
  const final = interpolate(t, [datos.duracion - 0.45, datos.duracion - 0.05], [0, 1], limites);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={ruta("mezcla.wav")} />
      <Sacudida golpes={datos.sacudidas}>
        {datos.escenas.map((e) => {
          const desde = Math.round(e.ini * FPS);
          const hasta = Math.round((e.fin + (e === ultima ? FUNDIDO / 2 : 0)) * FPS);
          return (
            <Sequence key={e.id} from={desde} durationInFrames={hasta - desde} premountFor={15}>
              <OffthreadVideo muted src={ruta(`${e.id}.mp4`)} style={{ width: "100%", height: "100%" }} />
            </Sequence>
          );
        })}
        {t >= datos.cta.ini - FUNDIDO / 2 && <Cta slug={slug} datos={datos} />}
      </Sacudida>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.5) 100%)" }} />
      {t < datos.cta.ini && (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 58%, rgba(5,5,5,0.4) 78%, rgba(5,5,5,0.45) 100%)" }} />
      )}
      <Particulas oro={ultima.ini} />
      <Destellos destellos={datos.destellos} />
      <Textos datos={datos} />
      <AbsoluteFill style={{ background: "#000", opacity: final }} />
    </AbsoluteFill>
  );
};
