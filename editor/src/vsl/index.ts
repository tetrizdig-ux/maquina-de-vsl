// Acha sozinho toda VSL em src/vsl/<nome>/index.tsx que exporte `composicao` (o scripts/nova.mjs já cria assim).
// Não precisa registrar nada à mão. A pasta `exemplo/` não exporta `composicao`: é só pra ler.
import type { VSL } from "../kit/formato";
import type { Marca } from "../kit/marca";

const pastas = import.meta.webpackContext("./", { recursive: true, regExp: /^\.\/[^/]+\/index\.tsx$/ });
export const VSLS = pastas
  .keys()
  .map((k) => pastas(k).composicao as VSL | undefined)
  .filter((c): c is VSL => !!c);

// a marca da pessoa (src/vsl/marca.ts), se já existe: vira a composição "Marca", uma prévia de cores, fontes e legenda
const raiz = import.meta.webpackContext("./", { recursive: false, regExp: /^\.\/marca\.ts$/ });
export const MARCA = raiz.keys().length ? (raiz(raiz.keys()[0]).marca as Marca) : undefined;
