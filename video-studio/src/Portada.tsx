import { AbsoluteFill } from "remotion";
import { Plano } from "./componentes/Escena.tsx";
import { LienzoAvatar } from "./componentes/Avatar.tsx";
import { paletas } from "./estilo.ts";
import type { PropsVideo } from "./modelo.ts";
import { BloqueTitular } from "./visuales/Titular.tsx";

/** Portada 9:16. El titular y la cara quedan dentro del recorte 3:4 de la cuadrícula. */
export const Portada: React.FC<PropsVideo> = ({ montaje }) => {
  if (!montaje) return null;
  const { plano, ...titular } = montaje.portada;
  if (plano) {
    const { fondo, persona } = montaje.planos[plano.nombre]!;
    return (
      <AbsoluteFill style={{ background: paletas.negro.fondo }}>
        <Plano src={fondo} segundo={plano.segundo} />
        <AbsoluteFill style={{ background: "rgba(10,10,10,0.45)" }} />
        <BloqueTitular {...titular} paleta={paletas.negro} maximo={{ cuerpo: 480, alto: 800 }} />
        <Plano src={persona} segundo={plano.segundo} transparente />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: paletas.crema.fondo }}>
      <AbsoluteFill style={{ transform: "translateY(60px)" }}>
        <BloqueTitular {...titular} paleta={paletas.crema} />
      </AbsoluteFill>
      {montaje.hayFoto ? (
        <AbsoluteFill style={{ transform: "translateY(430px)" }}>
          <LienzoAvatar />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
