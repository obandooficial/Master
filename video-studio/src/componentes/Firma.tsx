import { useToma } from "../contexto.ts";
import { entrar, marca, TEXTO } from "../estilo.ts";

/** Usuario de la marca, con un trazo rojo que se dibuja debajo. */
export const Firma: React.FC = () => {
  const { frame, palabras, aFrame } = useToma();
  const a = entrar(frame, aFrame(palabras[0]!.ini) + 8, 16);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1512, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TEXTO, fontWeight: 700, fontSize: 54, color: marca.crema, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
        {marca.usuario}
        <div style={{ height: 7, marginTop: 8, background: marca.rojo, transform: `scaleX(${entrar(frame, aFrame(palabras[0]!.ini) + 16, 20)})`, transformOrigin: "0 50%" }} />
      </div>
    </div>
  );
};
