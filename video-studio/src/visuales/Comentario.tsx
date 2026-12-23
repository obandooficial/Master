import { useToma } from "../contexto.ts";
import { entrar, marca, TEXTO } from "../estilo.ts";
import { momentoDe } from "../modelo.ts";

/** Llamada a la acción: alguien escribe la palabra clave en los comentarios y la envía. */
export const Comentario: React.FC<{ palabra: string }> = ({ palabra }) => {
  const { frame, duracion, toma, montaje, indice, aFrame } = useToma();
  const suena = momentoDe(montaje.palabras, indice, palabra);
  const envio = suena === undefined ? Math.round(duracion * 0.75) : aFrame(suena) + 6;
  const inicio = Math.max(8, envio - palabra.length * 4 - 6);
  const letras = Math.min(palabra.length, Math.max(0, Math.floor((frame - inicio) / 4)));
  const a = entrar(frame, 2, 14);
  const pulsar = entrar(frame, envio, 8);
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: toma.avatar === "medio" ? 380 : 620,
        height: 190,
        borderRadius: 95,
        background: marca.negro,
        color: marca.crema,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 26px 0 64px",
        fontFamily: TEXTO,
        fontWeight: 700,
        fontSize: 88,
        opacity: a,
        transform: `translateY(${(1 - a) * 60}px)`,
      }}
    >
      <span>
        {letras === 0 ? <span style={{ opacity: 0.5, fontSize: 60 }}>Escribe un comentario</span> : palabra.slice(0, letras)}
        {letras > 0 && letras < palabra.length ? <span style={{ color: marca.rojo }}>|</span> : null}
      </span>
      <svg width={138} height={138} viewBox="0 0 100 100" style={{ transform: `scale(${1 + 0.14 * Math.sin(pulsar * Math.PI)})`, flexShrink: 0 }}>
        <circle cx={50} cy={50} r={50} fill={letras === palabra.length ? marca.rojo : "#3a3835"} />
        <path d="M50 74V30M31 48l19-19 19 19" fill="none" stroke={marca.crema} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
