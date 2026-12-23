import { AbsoluteFill, Freeze, interpolate, OffthreadVideo, random, Sequence, staticFile } from "remotion";
import { useToma } from "../contexto.ts";
import { entrar, marca } from "../estilo.ts";
import { ALTO, ANCHO, FPS, momentoDe, type Escena as DatosEscena } from "../modelo.ts";

/** `segundo` puede ser negativo si la toma entra antes que el clip: espera en su primer fotograma. */
export const Plano: React.FC<{ src: string; segundo: number; transparente?: boolean }> = ({ src, segundo, transparente = false }) => {
  const inicio = Math.round(segundo * FPS);
  const espera = Math.max(0, -inicio);
  return (
    <Freeze frame={espera} active={(f) => f < espera}>
      <Sequence from={espera}>
        <OffthreadVideo
          muted
          transparent={transparente}
          src={staticFile(src)}
          trimBefore={Math.max(0, inicio)}
          style={{ width: ANCHO, height: ALTO }}
        />
      </Sequence>
    </Freeze>
  );
};

/** Motas de luz desenfocadas que suben despacio por delante de la cámara. */
const Motas: React.FC<{ reloj: number }> = ({ reloj }) => (
  <AbsoluteFill>
    {Array.from({ length: 22 }, (_, i) => {
      const r = (k: string) => random(`mota-${k}-${i}`);
      const lado = 5 + r("lado") * 16;
      const y = ((((r("y") * 2100 - reloj * (0.7 + r("v") * 1.6)) % 2100) + 2100) % 2100) - 90;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: r("x") * ANCHO + Math.sin(reloj / 40 + i) * 26,
            top: y,
            width: lado,
            height: lado,
            borderRadius: "50%",
            background: r("c") > 0.7 ? marca.rojo : marca.crema,
            opacity: (0.18 + r("o") * 0.4) * (0.65 + 0.35 * Math.sin(reloj / 14 + i * 2)),
            filter: `blur(${1 + r("b") * 4}px)`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/** Persona en su lugar real: fondo, letras (los hijos), silueta y luz, con la misma cámara. */
export const Escena: React.FC<{ escena: DatosEscena; children: React.ReactNode }> = ({ escena, children }) => {
  const { montaje, toma, indice, frame, duracion, aFrame } = useToma();
  const { fondo, persona } = montaje.planos[escena.plano]!;
  const segundo = toma.ini - escena.inicio;
  const golpes = escena.golpes.reduce((s, g) => s + 0.07 * entrar(frame, aFrame(momentoDe(montaje.palabras, indice, g)!) - 1, 8), 0);
  const zoom = interpolate(frame, [0, duracion], escena.zoom, { extrapolateRight: "clamp" }) + golpes;
  const { baja } = escena;
  const bajar = { transform: `translateY(${baja}px)` };
  const origen = `${escena.foco[0]}% ${escena.foco[1]}%`;
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: origen }}>
        <AbsoluteFill style={bajar}>
          <Plano src={fondo} segundo={segundo} />
        </AbsoluteFill>
        {baja ? <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${marca.negro} ${baja}px, rgba(10,10,10,0) ${baja + 260}px)` }} /> : null}
        <AbsoluteFill style={{ background: marca.negro, opacity: 0.42 * entrar(frame, 0, 10) }} />
        {/* Las letras se mueven menos que la persona: eso les da distancia. */}
        <AbsoluteFill style={{ transform: `scale(${1 / (1 + (zoom - 1) * 0.6)})`, transformOrigin: origen }}>{children}</AbsoluteFill>
        <AbsoluteFill style={bajar}>
          <Plano src={persona} segundo={segundo} transparente />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(10,10,10,0) 55%, rgba(10,10,10,0.6) 73%, rgba(10,10,10,0.7))" }} />
      <Motas reloj={Math.round(toma.ini * FPS) + frame} />
    </>
  );
};
