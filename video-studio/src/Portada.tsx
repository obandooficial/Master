import { AbsoluteFill } from "remotion";
import { LienzoAvatar } from "./componentes/Avatar.tsx";
import { paletas } from "./estilo.ts";
import type { PropsVideo } from "./modelo.ts";
import { BloqueTitular } from "./visuales/Titular.tsx";

/** Portada 9:16. El titular y la cara quedan dentro del recorte 3:4 de la cuadrícula. */
export const Portada: React.FC<PropsVideo> = ({ montaje }) => {
  if (!montaje) return null;
  return (
    <AbsoluteFill style={{ background: paletas.crema.fondo }}>
      <AbsoluteFill style={{ transform: "translateY(60px)" }}>
        <BloqueTitular {...montaje.portada} paleta={paletas.crema} />
      </AbsoluteFill>
      {montaje.hayFoto ? (
        <AbsoluteFill style={{ transform: "translateY(430px)" }}>
          <LienzoAvatar />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
