import { z } from "zod";

export const FPS = 30;
export const ANCHO = 1080;
export const ALTO = 1920;

/** Texto que entra en pantalla cuando se oye la palabra `cuando` (o repartido, si falta). */
const elemento = z.object({
  titulo: z.string(),
  cuando: z.string().optional(),
  icono: z.enum(["avatar", "onda", "color"]).optional(),
});
export type Elemento = z.infer<typeof elemento>;

export const visualSchema = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("ninguno") }),
  z.object({ tipo: z.literal("titular"), lineas: z.array(z.string()).min(1).max(4) }),
  z.object({ tipo: z.literal("lista"), elementos: z.array(elemento).min(1).max(5) }),
  z.object({
    tipo: z.literal("cifra"),
    desde: z.number(),
    hasta: z.number(),
    formato: z.enum(["numero", "hora"]).default("numero"),
    prefijo: z.string().default(""),
    sufijo: z.string().default(""),
    etiqueta: z.string().default(""),
  }),
  z.object({ tipo: z.literal("documento"), titulo: z.string(), lineas: z.array(z.string()).min(1).max(7) }),
  z.object({ tipo: z.literal("onda") }),
  z.object({ tipo: z.literal("capas"), elementos: z.array(elemento).min(2).max(5) }),
  z.object({ tipo: z.literal("cambio"), antes: z.string(), despues: z.string() }),
  z.object({ tipo: z.literal("tarjetas"), elementos: z.array(elemento).min(2).max(3) }),
  z.object({ tipo: z.literal("comentario"), palabra: z.string() }),
  z.object({
    tipo: z.literal("letras"),
    /** Palabras enormes detrás de la persona. No hace falta que se digan; `cuando` sí. */
    palabras: z
      .array(
        z.object({
          texto: z.string(),
          cuando: z.string().optional(),
          color: z.enum(["crema", "rojo", "contorno"]).default("crema"),
          /** Palabra en la que una barra roja la tacha. */
          tachar: z.string().optional(),
        }),
      )
      .min(1)
      .max(5),
    /** `una`: cada palabra releva a la anterior. `apiladas`: se van sumando de arriba abajo. */
    modo: z.enum(["una", "apiladas"]).default("una"),
    adorno: z.enum(["ninguno", "filas", "rayos"]).default("ninguno"),
    /** Los adornos se desvanecen donde acaban las letras, para no pasar por detrás de la persona. */
    despejado: z.boolean().default(false),
    /** Banda del lienzo que ocupan, en píxeles. */
    arriba: z.number().default(90),
    alto: z.number().default(430),
  }),
  z.object({
    tipo: z.literal("broll"),
    /** Ruta dentro de public/, por ejemplo "broll/estudio.mp4". Acepta vídeo o imagen. */
    src: z.string(),
    pie: z.string().optional(),
  }),
]);
export type Visual = z.infer<typeof visualSchema>;

/** Plano ya animado y con su propio fondo: `proyectos/<nombre>/planos/<plano>.mp4`. */
const escenaSchema = z.object({
  plano: z.string(),
  /** Segundo de la narración en que empieza el clip. */
  inicio: z.number().min(0),
  zoom: z.tuple([z.number().min(1), z.number().min(1)]).default([1, 1.05]),
  /** Punto del encuadre, en porcentaje, hacia el que se acerca la cámara. */
  foco: z.tuple([z.number(), z.number()]).default([50, 35]),
  /** Píxeles que baja la imagen para dejar sitio a las letras sobre la cabeza. El hueco se funde a negro. */
  baja: z.number().min(0).default(0),
  /** Palabras en las que la cámara da un salto hacia delante. */
  golpes: z.array(z.string()).default([]),
});
export type Escena = z.infer<typeof escenaSchema>;

export const efectos = ["golpe", "barrido", "clic", "subida", "pop"] as const;
export const secciones = ["gancho", "problema", "desarrollo", "solucion", "cta"] as const;

export const tomaSchema = z.object({
  seccion: z.enum(secciones),
  /** Lo que se dice. Es lo único imprescindible junto con la sección. */
  texto: z.string().min(1),
  /** Palabras del texto que van en rojo. */
  destacar: z.array(z.string()).default([]),
  fondo: z.enum(["crema", "negro", "rojo"]).default("negro"),
  avatar: z.enum(["completo", "cerca", "medio", "oculto"]).default("oculto"),
  /** Alternativa a `avatar`: la persona en un lugar real, con las letras detrás de ella. */
  escena: escenaSchema.optional(),
  visual: visualSchema.default({ tipo: "ninguno" }),
  /** Muestra el usuario de `config/marca.json` bajo los subtítulos. */
  firma: z.boolean().default(false),
  transicion: z.enum(["corte", "barrido", "empuje"]).default("corte"),
  efectos: z.array(z.object({ tipo: z.enum(efectos), cuando: z.string().optional() })).default([]),
  /** Prompt para generar B-roll de esta toma con una herramienta externa. No se usa al renderizar. */
  promptVisual: z.string().optional(),
});
export type Toma = z.infer<typeof tomaSchema>;

export const guionSchema = z.object({
  titulo: z.string(),
  tema: z.string(),
  ganchos: z.array(z.string()).length(3),
  tomas: z.array(tomaSchema).min(1),
  portada: z.object({
    lineas: z.array(z.string()).min(1).max(4),
    destacar: z.array(z.string()).default([]),
    /** Fotograma de un plano para usarlo de fondo en lugar de la foto recortada. */
    plano: z.object({ nombre: z.string(), segundo: z.number() }).optional(),
  }),
  /** Volumen de `proyectos/<nombre>/musica.*`, si el proyecto trae su propia música. */
  musica: z.object({ volumen: z.number(), volumenConVoz: z.number() }).optional(),
  /** Segundos que aguanta el final tras la última palabra. */
  cola: z.number().min(0).optional(),
  copy: z.object({ texto: z.string(), hashtags: z.array(z.string()) }),
});
export type Guion = z.infer<typeof guionSchema>;

/** Palabra hablada, con tiempos en segundos. */
export type Palabra = { texto: string; ini: number; fin: number; toma: number; clave: boolean };

export type ClipAvatar = { src: string; ini: number; fin: number };

/** Todo lo que Remotion necesita para montar el vídeo. Lo escribe `npm run video`. */
export type Montaje = {
  slug: string;
  duracion: number;
  narracion: string;
  tomas: (Toma & { ini: number; fin: number })[];
  palabras: Palabra[];
  /** Volumen de la voz por fotograma, de 0 a 1. */
  envolvente: number[];
  clips: ClipAvatar[];
  hayFoto: boolean;
  /** Cada plano de escena y su silueta con transparencia. */
  planos: Record<string, { fondo: string; persona: string }>;
  portada: Guion["portada"];
  musica: { archivo: string; volumen: number; volumenConVoz: number };
  volumenEfectos: number;
};

export const normalizar = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

export const separarPalabras = (s: string) => s.split(/\s+/).filter((p) => normalizar(p) !== "");

/** Segundo en que se oye `cuando` dentro de la toma, o undefined si no aparece. */
export const momentoDe = (palabras: Palabra[], toma: number, cuando?: string) =>
  cuando === undefined
    ? undefined
    : palabras.find((p) => p.toma === toma && normalizar(p.texto) === normalizar(cuando))?.ini;

export type PropsVideo = { slug: string; montaje?: Montaje };
