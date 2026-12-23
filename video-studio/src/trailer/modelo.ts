import { z } from "zod";

/** `*palabra*` va en rojo. */
const linea = z.object({ texto: z.string(), tam: z.number(), ini: z.number() });

export const trailerSchema = z.object({
  titulo: z.string(),
  duracion: z.number(),
  escenas: z.array(z.object({ id: z.string(), ini: z.number(), fin: z.number() })).min(1),
  cta: z.object({
    ini: z.number(),
    /** Imagen final con el texto ya integrado, dentro de public/generado/<nombre>/. Sin ella se escribe `lineas`. */
    imagen: z.string().nullable(),
    lineas: z.tuple([z.string(), z.string(), z.string()]),
    /** Segundo en que se oye la palabra clave. */
    golpe: z.number(),
  }),
  subtitulos: z.array(z.object({ texto: z.string(), ini: z.number(), fin: z.number() })),
  titulares: z.array(
    z.object({
      tipo: z.enum(["impacto", "escribir"]),
      ini: z.number(),
      fin: z.number(),
      /** Solo en `escribir`: segundo en que el texto empieza a borrarse. */
      borrar: z.number().optional(),
      y: z.number(),
      lineas: z.array(linea).min(1),
    }),
  ),
  destellos: z.array(
    z.object({
      en: z.number(),
      dur: z.number(),
      tipo: z.enum(["negro", "rojo", "oro", "pulso"]),
      x: z.number().default(50),
      y: z.number().default(50),
    }),
  ),
  sacudidas: z.array(z.object({ en: z.number(), fuerza: z.number() })),
});
export type DatosTrailer = z.infer<typeof trailerSchema>;
export type Titular = DatosTrailer["titulares"][number];
export type PropsTrailer = { slug: string; datos?: DatosTrailer };
