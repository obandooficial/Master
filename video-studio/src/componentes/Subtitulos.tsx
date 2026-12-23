import { fitText } from "@remotion/layout-utils";
import { useToma } from "../contexto.ts";
import { entrar, estiloTitular, marca, TITULAR } from "../estilo.ts";
import type { Palabra } from "../modelo.ts";

const limpiar = (s: string) => s.replace(/[.,;:]+$/, "");

/** Grupos de hasta tres palabras cortas, sin cruzar una pausa de puntuación. */
export const agrupar = (palabras: Palabra[], maxLetras = 17) => {
  const grupos: Palabra[][] = [];
  let cerrar = true;
  for (const p of palabras) {
    const actual = grupos.at(-1);
    const letras = actual?.reduce((s, q) => s + q.texto.length + 1, 0) ?? 0;
    if (cerrar || !actual || actual.length >= 3 || letras + p.texto.length > maxLetras) grupos.push([p]);
    else actual.push(p);
    cerrar = /[.,;:?!]$/.test(p.texto);
  }
  return grupos;
};

export const Subtitulos: React.FC = () => {
  const { palabras, frame, aFrame, toma, paleta } = useToma();
  // El titular ya muestra cada palabra a la vez que se oye.
  if (toma.visual.tipo === "titular") return null;

  const grupos = agrupar(palabras);
  const i = grupos.findLastIndex((g) => aFrame(g[0]!.ini) <= frame + 1);
  const grupo = grupos[Math.max(0, i)];
  if (!grupo) return null;

  const sobreRopa = toma.avatar !== "oculto" || toma.escena !== undefined;
  const ancho = toma.avatar === "medio" ? 590 : 900;
  const { fontSize } = fitText({
    text: grupo.map((p) => limpiar(p.texto)).join(" "),
    withinWidth: ancho,
    fontFamily: TITULAR,
    fontWeight: 900,
    letterSpacing: "-0.01em",
    textTransform: "uppercase",
  });
  const cuerpo = Math.min(fontSize * 0.97, toma.avatar === "medio" ? 120 : 148);

  return (
    <div
      style={{
        ...estiloTitular,
        position: "absolute",
        left: 0,
        right: 0,
        top: toma.escena ? 1400 : { oculto: 1360, medio: 1480, completo: 1555, cerca: 1555 }[toma.avatar],
        transform: "translateY(-50%)",
        display: "flex",
        justifyContent: "center",
        gap: "0.2em",
        fontSize: cuerpo,
        whiteSpace: "nowrap",
        color: sobreRopa ? marca.crema : paleta.tinta,
        textShadow: toma.escena ? "0 4px 28px rgba(0,0,0,0.75)" : undefined,
      }}
    >
      {grupo.map((p, k) => {
        const a = entrar(frame, aFrame(p.ini) - 1, 7);
        return (
          <span
            key={k}
            style={{
              opacity: 0.22 + 0.78 * a,
              transform: `translateY(${(1 - a) * 10}px) scale(${p.clave ? 0.9 + 0.1 * a : 1})`,
              color: p.clave && a > 0 ? (sobreRopa ? marca.rojo : paleta.acento) : undefined,
            }}
          >
            {limpiar(p.texto)}
          </span>
        );
      })}
    </div>
  );
};
