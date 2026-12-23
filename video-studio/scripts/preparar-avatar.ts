import { existsSync } from "node:fs";
import { ejecutar, ErrorDeUso, python } from "./comun.ts";

await ejecutar(async () => {
  const [foto, ...recorte] = process.argv.slice(2);
  if (!foto || !existsSync(foto) || ![0, 4].includes(recorte.length))
    throw new ErrorDeUso("Uso: npm run avatar:preparar -- ruta/a/tu-foto.png [x0 y0 x1 y1]");
  console.log(python("recortar.py", [foto, "public/avatar", ...recorte]).toString().trim());
  console.log("Listo: public/avatar/avatar.png");
});
