import type { Visual } from "../modelo.ts";
import { BRoll } from "./BRoll.tsx";
import { Cambio } from "./Cambio.tsx";
import { Capas } from "./Capas.tsx";
import { Cifra } from "./Cifra.tsx";
import { Comentario } from "./Comentario.tsx";
import { Documento } from "./Documento.tsx";
import { Letras } from "./Letras.tsx";
import { Lista } from "./Lista.tsx";
import { Onda } from "./Onda.tsx";
import { Tarjetas } from "./Tarjetas.tsx";
import { Titular } from "./Titular.tsx";

export const RecursoVisual: React.FC<{ visual: Visual }> = ({ visual: v }) => {
  switch (v.tipo) {
    case "ninguno": return null;
    case "titular": return <Titular {...v} />;
    case "lista": return <Lista {...v} />;
    case "cifra": return <Cifra {...v} />;
    case "documento": return <Documento {...v} />;
    case "onda": return <Onda />;
    case "capas": return <Capas {...v} />;
    case "cambio": return <Cambio {...v} />;
    case "tarjetas": return <Tarjetas {...v} />;
    case "comentario": return <Comentario {...v} />;
    case "letras": return <Letras {...v} />;
    case "broll": return <BRoll {...v} />;
  }
};
