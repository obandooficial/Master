import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { ALTO, ANCHO, FPS } from "../modelo.ts";
import type { DatosTrailer } from "./modelo.ts";

const limites = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Polvo en suspensión: frío al principio, brasas rojas en la transformación y oro al amanecer. */
export const Particulas: React.FC<{ oro: number }> = ({ oro }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const color = t < 9 ? "190,205,225" : t < oro ? "255,90,50" : "255,205,130";
  const fuerza = t < 9 ? 0.35 : 0.6;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      {Array.from({ length: 34 }, (_, i) => {
        const r = (k: string) => random(`${k}${i}`);
        const cerca = r("z");
        const y = ALTO * ((((r("y") - t * (0.015 + 0.05 * cerca)) % 1) + 1) % 1);
        const x = ANCHO * r("x") + Math.sin(t * (0.4 + r("v")) + i) * 40;
        const d = 3 + cerca * cerca * 16;
        const brillo = (0.4 + 0.6 * Math.sin(t * (1 + r("b") * 2) + i * 3) ** 2) * fuerza * (1 - 0.55 * cerca);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: d,
              height: d,
              borderRadius: "50%",
              opacity: brillo,
              background: `radial-gradient(circle, rgba(${color},1) 0%, rgba(${color},0.4) 40%, rgba(${color},0) 70%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Destellos: React.FC<{ destellos: DatosTrailer["destellos"] }> = ({ destellos }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <>
      {destellos.map((d) => {
        const antes = d.tipo === "pulso" ? 0.05 : d.tipo === "negro" ? 0.22 : 0.2;
        if (t < d.en - antes || t > d.en + d.dur) return null;
        const a = interpolate(t, [d.en - antes, d.en, d.en + d.dur], [0, 1, 0], limites);
        const f = a * a;
        if (d.tipo === "negro") return <AbsoluteFill key={d.en} style={{ background: "#000", opacity: a }} />;
        const [nucleo, halo] = d.tipo === "oro" ? ["255,240,210", "255,170,70"] : ["255,225,210", "255,34,0"];
        const pleno = d.tipo === "pulso" ? 0.4 : 1;
        return (
          <AbsoluteFill key={d.en} style={{ mixBlendMode: "screen", opacity: f * pleno }}>
            <AbsoluteFill
              style={{
                background: `radial-gradient(circle at ${d.x}% ${d.y}%, rgba(${nucleo},1) 0%, rgba(${halo},0.95) ${10 + 26 * a}%, rgba(${halo},0.45) ${45 + 25 * a}%, rgba(${halo},0.12) 100%)`,
              }}
            />
            {/* Destello anamórfico: línea horizontal que cruza el cuadro. */}
            <div
              style={{
                position: "absolute",
                left: "-20%",
                right: "-20%",
                top: `${d.y}%`,
                height: 10 + 26 * a,
                transform: "translateY(-50%)",
                background: `radial-gradient(ellipse at ${d.x}% 50%, rgba(${nucleo},1) 0%, rgba(${halo},0.8) 30%, rgba(${halo},0) 72%)`,
              }}
            />
          </AbsoluteFill>
        );
      })}
    </>
  );
};
