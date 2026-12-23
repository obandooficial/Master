import { AbsoluteFill, Img, interpolate, OffthreadVideo, staticFile } from "remotion";
import { useToma } from "../contexto.ts";
import { marca, TEXTO } from "../estilo.ts";

const cubrir = { width: "100%", height: "100%", objectFit: "cover" } as const;

/** Vídeo o imagen a pantalla completa con un acercamiento lento. */
export const BRoll: React.FC<{ src: string; pie?: string }> = ({ src, pie }) => {
  const { frame, duracion } = useToma();
  const url = staticFile(src);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, duracion], [1.02, 1.1])})` }}>
        {/\.(mp4|mov|webm)$/i.test(src) ? <OffthreadVideo muted src={url} style={cubrir} /> : <Img src={url} style={cubrir} />}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(${marca.negro}00 45%, ${marca.negro}d9 72%)` }} />
      {pie ? <div style={{ position: "absolute", left: 80, top: 230, fontFamily: TEXTO, fontWeight: 700, fontSize: 48, color: marca.crema }}>{pie}</div> : null}
    </AbsoluteFill>
  );
};
