import { fitText } from "@remotion/layout-utils";
import { useToma } from "../contexto.ts";
import { entrar, estiloTitular, TITULAR } from "../estilo.ts";

/** Una frase se tacha y otra ocupa su lugar. */
export const Cambio: React.FC<{ antes: string; despues: string }> = ({ antes, despues }) => {
  const { frame, duracion, paleta } = useToma();
  const tachar = entrar(frame, Math.round(duracion * 0.22), 12);
  const nueva = entrar(frame, Math.round(duracion * 0.4), 14);
  const cuerpo = (t: string, max: number) =>
    Math.min(max, fitText({ text: t, withinWidth: 900, fontFamily: TITULAR, fontWeight: 900, textTransform: "uppercase" }).fontSize * 0.97);
  return (
    <div style={{ ...estiloTitular, position: "absolute", left: 80, top: 430, width: 920, color: paleta.tinta, whiteSpace: "nowrap" }}>
      <span style={{ position: "relative", display: "inline-block", fontSize: cuerpo(antes, 170), opacity: 1 - 0.55 * tachar }}>
        {antes}
        <span style={{ position: "absolute", left: "-2%", top: "44%", height: "0.1em", width: `${tachar * 104}%`, background: paleta.acento }} />
      </span>
      <div style={{ clipPath: "inset(-12% 0 0 0)", marginTop: 40 }}>
        <div style={{ fontSize: cuerpo(despues, 250), transform: `translateY(${(1 - nueva) * 135}%)` }}>{despues}</div>
      </div>
    </div>
  );
};
