import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { entrar, marca } from "../estilo.ts";
import type { Toma } from "../modelo.ts";

/** Entrada de una toma sobre la anterior, que sigue debajo unos fotogramas más. */
export const Transicion: React.FC<{ tipo: Toma["transicion"]; children: React.ReactNode }> = ({ tipo, children }) => {
  const frame = useCurrentFrame();
  if (tipo === "empuje")
    return <AbsoluteFill style={{ transform: `translateY(${(1 - entrar(frame, 0, 12)) * 100}%)` }}>{children}</AbsoluteFill>;
  if (tipo === "barrido") {
    const x = interpolate(frame, [0, 9], [0, 125], { extrapolateRight: "clamp" });
    return (
      <>
        <AbsoluteFill style={{ clipPath: `polygon(0 0, ${x - 8}% 0, ${x - 22}% 100%, 0 100%)` }}>{children}</AbsoluteFill>
        {x < 125 ? (
          <AbsoluteFill
            style={{
              background: marca.rojo,
              clipPath: `polygon(${x - 8}% 0, ${x + 6}% 0, ${x - 8}% 100%, ${x - 22}% 100%)`,
            }}
          />
        ) : null}
      </>
    );
  }
  return children;
};
