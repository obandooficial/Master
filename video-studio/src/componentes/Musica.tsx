import { useMemo } from "react";
import { Audio, interpolate, staticFile } from "remotion";
import { FPS, type Montaje } from "../modelo.ts";

/** Volumen por fotograma: baja mientras hay voz y sube en las pausas, sin saltos. */
export const curvaDeVolumen = (envolvente: number[], total: number, alto: number, bajo: number) => {
  const curva: number[] = [];
  let v = alto;
  for (let f = 0; f < total; f++) {
    // Mira un poco por delante para apartarse antes de que entre la voz.
    const hayVoz = envolvente.slice(Math.max(0, f - 6), f + 8).some((n) => n > 0.06);
    const objetivo = hayVoz ? bajo : alto;
    v += (objetivo - v) * (objetivo < v ? 0.25 : 0.07);
    curva.push(v);
  }
  return curva;
};

export const Musica: React.FC<{ montaje: Montaje }> = ({ montaje }) => {
  const { musica, envolvente, duracion } = montaje;
  const total = Math.round(duracion * FPS);
  const curva = useMemo(
    () => curvaDeVolumen(envolvente, total, musica.volumen, musica.volumenConVoz),
    [envolvente, total, musica],
  );
  return (
    <Audio
      loop
      loopVolumeCurveBehavior="extend"
      src={staticFile(musica.archivo)}
      volume={(f) =>
        (curva[Math.min(f, total - 1)] ?? 0) *
        interpolate(f, [total - 20, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      }
    />
  );
};
