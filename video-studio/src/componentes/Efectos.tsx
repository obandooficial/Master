import { Audio, Sequence, staticFile } from "remotion";
import { FPS, momentoDe, type Montaje } from "../modelo.ts";

const DURACION_SUBIDA = 1.2;

/** Cada efecto suena con su palabra, o al empezar la toma. La subida acaba justo en el corte. */
export const Efectos: React.FC<{ montaje: Montaje }> = ({ montaje }) =>
  montaje.tomas.flatMap((toma, i) =>
    toma.efectos.map((e, k) => {
      const segundo =
        e.tipo === "subida" ? toma.fin - DURACION_SUBIDA : (momentoDe(montaje.palabras, i, e.cuando) ?? toma.ini - 0.1);
      return (
        <Sequence key={`${i}-${k}`} from={Math.max(0, Math.round(segundo * FPS))} layout="none">
          <Audio src={staticFile(`audio/${e.tipo}.wav`)} volume={montaje.volumenEfectos} />
        </Sequence>
      );
    }),
  );
