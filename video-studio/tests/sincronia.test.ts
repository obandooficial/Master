import assert from "node:assert/strict";
import { test } from "node:test";
import { guionSchema, type Guion } from "../src/modelo.ts";
import { alinear, cortarTomas, palabrasDeCaracteres, tramosDeAvatar } from "../scripts/sincronia.ts";

const guion = (...tomas: object[]): Guion =>
  guionSchema.parse({
    titulo: "t", tema: "t", ganchos: ["a", "b", "c"], tomas,
    portada: { lineas: ["x"] }, copy: { texto: "", hashtags: [] },
  });
const oir = (texto: string) => texto.split(" ").map((p, i) => ({ texto: p, ini: i, fin: i + 0.5 }));

test("usa el texto del guion y los tiempos del audio, aunque se oiga mal una palabra", () => {
  const g = guion({ seccion: "gancho", texto: "Un solo reel." }, { seccion: "cta", texto: "¿Te sirve?" });
  const p = alinear(g, oir("un solo rel te sirve"), 5);
  assert.deepEqual(p.map((x) => x.texto), ["Un", "solo", "reel.", "¿Te", "sirve?"]);
  assert.deepEqual(p.map((x) => x.ini), [0, 1, 2, 3, 4]);
});

test("reparte en el hueco las palabras que no se reconocen, sin retroceder", () => {
  const g = guion({ seccion: "gancho", texto: "uno dos XJ9 QQ7 cinco seis" });
  const p = alinear(g, [
    { texto: "uno", ini: 0, fin: 0.5 }, { texto: "dos", ini: 1, fin: 1.5 },
    { texto: "cinco", ini: 3.5, fin: 4 }, { texto: "seis", ini: 4, fin: 4.5 },
  ], 5);
  assert.deepEqual(p.map((x) => x.ini), [0, 1, 1.5, 2.5, 3.5, 4]);
});

test("rechaza un audio que no corresponde al guion", () => {
  const g = guion({ seccion: "gancho", texto: "hola amigos de Barcelona" });
  assert.throws(() => alinear(g, oir("receta para hacer arepas"), 5), /no parece corresponder/);
});

test("las palabras repetidas se casan en orden", () => {
  const g = guion({ seccion: "gancho", texto: "tu cara tu voz tu estilo" });
  assert.deepEqual(alinear(g, oir("tu cara tu voz tu estilo"), 6).map((x) => x.ini), [0, 1, 2, 3, 4, 5]);
});

test("las tomas cubren todo el vídeo sin huecos", () => {
  const g = guion({ seccion: "gancho", texto: "uno dos" }, { seccion: "cta", texto: "tres cuatro" });
  const t = cortarTomas(g, alinear(g, oir("uno dos tres cuatro"), 4), 5);
  assert.equal(t[0]!.ini, 0);
  assert.equal(t[0]!.fin, t[1]!.ini);
  assert.equal(t[1]!.fin, 5);
});

test("solo se piden los tramos visibles del avatar y se unen los contiguos", () => {
  const t = (avatar: string, ini: number, fin: number) => ({ avatar, ini, fin });
  assert.deepEqual(
    tramosDeAvatar([t("completo", 0, 3), t("medio", 3, 5), t("oculto", 5, 20), t("cerca", 20, 24)]),
    [{ ini: 0, fin: 5 }, { ini: 20, fin: 24 }],
  );
});

test("agrupa los caracteres de ElevenLabs en palabras", () => {
  const p = palabrasDeCaracteres({
    characters: [..."Es él"],
    character_start_times_seconds: [0, 0.1, 0.2, 0.3, 0.4],
    character_end_times_seconds: [0.1, 0.2, 0.3, 0.4, 0.5],
  });
  assert.deepEqual(p, [{ texto: "Es", ini: 0, fin: 0.2 }, { texto: "él", ini: 0.3, fin: 0.5 }]);
});
