// Gera imagem com o Seedream 4.5 (via fal) no formato da VSL: ambiente atrás do avatar, cena de metáfora, fundo.
// Uso: node scripts/imagem.mjs <vsl> <nome> "<prompt>" [--n=1] [--custo]   → editor/public/vsl/<vsl>/<nome>.jpg (ou <nome>-2.jpg …)
// Custo: US$ 0,04 por imagem. --custo só mostra a conta.
// Dica de prompt pra ambiente: "foto comum de iPhone", luz natural, bagunça leve, nada simétrico (sala perfeita de banco de imagem não convence).
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { EDITOR, RAIZ, anotarGasto, carregarEnv, formatoDa, lerFlags } from "./comum.mjs";

carregarEnv();
const [vsl, nome, prompt] = process.argv.slice(2);
if (!vsl || !nome || !prompt) throw new Error('uso: node scripts/imagem.mjs <vsl> <nome> "<prompt>" [--n=1] [--custo]');
const { n = 1, custo } = lerFlags(process.argv.slice(5));
const PRECO = 0.04;
console.log(`custo: ${n} × Seedream 4.5 (US$ ${PRECO}) = US$ ${(Number(n) * PRECO).toFixed(2)}`);
if (custo) process.exit(0);
const vertical = formatoDa(vsl) === "9:16";
process.env.FAL_PEDIDOS = join(RAIZ, "midia", vsl, "pedidos-fal.log");
mkdirSync(join(RAIZ, "midia", vsl), { recursive: true });
const { rodar, baixar } = await import("./fal.mjs");
const out = await rodar("fal-ai/bytedance/seedream/v4.5/text-to-image", {
  prompt,
  num_images: Number(n),
  image_size: vertical ? { width: 1440, height: 2560 } : { width: 2560, height: 1440 },
});
const pub = join(EDITOR, "public", "vsl", vsl);
mkdirSync(pub, { recursive: true });
for (const [i, img] of out.images.entries()) {
  const arq = join(pub, `${nome}${i ? `-${i + 1}` : ""}.jpg`);
  await baixar(img.url, arq);
  console.log(`  → public/vsl/${vsl}/${arq.split(/[\\/]/).pop()}`);
}
anotarGasto(vsl, `imagem ${nome}: ${n} × Seedream 4.5 = US$ ${(Number(n) * PRECO).toFixed(2)}`);
