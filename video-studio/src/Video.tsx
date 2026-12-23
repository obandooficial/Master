import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Avatar } from "./componentes/Avatar.tsx";
import { Efectos } from "./componentes/Efectos.tsx";
import { Escena } from "./componentes/Escena.tsx";
import { Firma } from "./componentes/Firma.tsx";
import { Musica } from "./componentes/Musica.tsx";
import { Subtitulos } from "./componentes/Subtitulos.tsx";
import { Transicion } from "./componentes/Transicion.tsx";
import { ContextoToma } from "./contexto.ts";
import { paletas } from "./estilo.ts";
import { FPS, type PropsVideo } from "./modelo.ts";
import { RecursoVisual } from "./visuales/index.tsx";

const SOLAPE = 12; // Fotogramas que la toma anterior aguanta debajo de la siguiente.

export const Video: React.FC<PropsVideo> = ({ montaje }) => {
  if (!montaje) return null;
  return (
    <AbsoluteFill>
      {montaje.tomas.map((toma, indice) => {
        const paleta = paletas[toma.fondo];
        const desde = Math.round(toma.ini * FPS);
        return (
          <Sequence key={indice} from={desde} durationInFrames={Math.round(toma.fin * FPS) - desde + SOLAPE} name={toma.texto}>
            <ContextoToma.Provider value={{ montaje, indice, paleta }}>
              <Transicion tipo={toma.transicion}>
                <AbsoluteFill style={{ background: paleta.fondo }}>
                  {toma.escena ? (
                    <Escena escena={toma.escena}>
                      <RecursoVisual visual={toma.visual} />
                    </Escena>
                  ) : (
                    <RecursoVisual visual={toma.visual} />
                  )}
                  <Avatar />
                  <Subtitulos />
                  {toma.firma ? <Firma /> : null}
                </AbsoluteFill>
              </Transicion>
            </ContextoToma.Provider>
          </Sequence>
        );
      })}
      <Audio src={staticFile(montaje.narracion)} />
      <Musica montaje={montaje} />
      <Efectos montaje={montaje} />
    </AbsoluteFill>
  );
};
