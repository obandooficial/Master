import { useToma } from "../contexto.ts";
import { entrar, marca, TEXTO } from "../estilo.ts";

/** Hoja donde el texto se escribe solo. */
export const Documento: React.FC<{ titulo: string; lineas: string[] }> = ({ titulo, lineas }) => {
  const { frame, duracion, toma } = useToma();
  const compacto = toma.avatar === "medio";
  const total = lineas.join("").length;
  const escritas = Math.max(0, ((frame - 8) / (duracion * 0.7)) * total);
  const a = entrar(frame, 2, 16);
  const cuerpo = Math.min(compacto ? 54 : 78, (compacto ? 330 : 760) / (lineas.length * 1.25));
  let previas = 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        top: compacto ? 215 : 260,
        height: compacto ? 500 : 900,
        background: marca.negro,
        color: marca.crema,
        borderRadius: 26,
        padding: compacto ? "28px 48px" : "48px 60px",
        fontFamily: TEXTO,
        fontWeight: 700,
        transform: `translateY(${(1 - a) * 90}px) rotate(${(1 - a) * -3}deg)`,
        opacity: a,
      }}
    >
      <div style={{ fontSize: 36, color: marca.rojo, marginBottom: compacto ? 16 : 34 }}>{titulo}</div>
      {lineas.map((l, i) => {
        const visibles = Math.floor(Math.min(l.length, Math.max(0, escritas - previas)));
        const activa = escritas >= previas && escritas < previas + l.length;
        previas += l.length;
        return (
          <div key={i} style={{ fontSize: cuerpo, lineHeight: 1.25, height: cuerpo * 1.25, whiteSpace: "nowrap" }}>
            {l.slice(0, visibles)}
            {activa ? <span style={{ display: "inline-block", width: 5, height: cuerpo * 0.85, background: marca.rojo, marginLeft: 6, verticalAlign: "-10%" }} /> : null}
          </div>
        );
      })}
    </div>
  );
};
