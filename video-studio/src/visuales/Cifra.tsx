import { interpolate, Easing } from "remotion";
import { useToma } from "../contexto.ts";
import { estiloTitular, TEXTO } from "../estilo.ts";
import type { Visual } from "../modelo.ts";

const comoHora = (h: number) => {
  const minutos = Math.round(h * 60);
  return `${String(Math.floor(minutos / 60) % 24).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
};

/** Contador grande. En formato hora añade un reloj que corre a la vez. */
export const Cifra: React.FC<Extract<Visual, { tipo: "cifra" }>> = ({ desde, hasta, formato, prefijo, sufijo, etiqueta }) => {
  const { frame, duracion, paleta } = useToma();
  const v = interpolate(frame, [0, duracion * 0.88], [desde, hasta], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const texto = formato === "hora" ? comoHora(v) : `${prefijo}${Math.round(v).toLocaleString("es-ES")}${sufijo}`;
  const letras = (formato === "hora" ? comoHora(hasta) : `${prefijo}${hasta.toLocaleString("es-ES")}${sufijo}`).length;
  const cuerpo = Math.min(430, 2100 / letras);
  const aguja = (grados: number, largo: number, grosor: number) => (
    <line x1={0} y1={0} x2={0} y2={-largo} stroke={paleta.tinta} strokeWidth={grosor} strokeLinecap="round" transform={`rotate(${grados})`} />
  );
  return (
    <div style={{ position: "absolute", inset: "230px 0 auto 0", height: 960, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: paleta.tinta }}>
      {formato === "hora" ? (
        <svg width={360} height={360} viewBox="-100 -100 200 200" style={{ marginBottom: 40 }}>
          <circle r={90} fill="none" stroke={paleta.tinta} strokeWidth={9} />
          {aguja(v * 30, 46, 11)}
          {aguja(v * 360, 68, 7)}
          <circle r={8} fill={paleta.acento} />
        </svg>
      ) : null}
      <div style={{ ...estiloTitular, fontSize: cuerpo, fontVariantNumeric: "tabular-nums" }}>{texto}</div>
      {etiqueta ? <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 58, marginTop: 14 }}>{etiqueta}</div> : null}
    </div>
  );
};
