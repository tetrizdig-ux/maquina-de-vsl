// Gera B-roll de representação com o MiniMax H3 Max Turbo (direto do texto), no formato da VSL, curto.
// Uso: node scripts/broll.mjs <vsl> <nome> <segundos> "<prompt>" [--custo]   → midia/<vsl>/broll-ia/<nome>.mp4
//      (e copia pra editor/public/vsl/<vsl>/<nome>.mp4, pronto pra usar na cena)
// Custo: segundos × US$ 0,04 (768P). --custo só mostra a conta; sem ele, gasta.
import { join } from "node:path";
import { copyFileSync, mkdirSync, appendFileSync } from "node:fs";
import { EDITOR, RAIZ, anotarGasto, carregarEnv, formatoDa } from "./comum.mjs";

carregarEnv();
const [vsl, nome, seg, prompt] = process.argv.slice(2);
if (!vsl || !nome || !seg || !prompt) throw new Error('uso: node scripts/broll.mjs <vsl> <nome> <segundos> "<prompt>" [--custo]');
const PRECO = 0.04;
console.log(`custo: ${seg}s × H3 Max Turbo 768P (US$ ${PRECO}/s) = US$ ${(Number(seg) * PRECO).toFixed(2)}`);
if (process.argv.includes("--custo")) process.exit(0);
const pasta = join(RAIZ, "midia", vsl, "broll-ia");
mkdirSync(pasta, { recursive: true });
process.env.FAL_PEDIDOS = join(RAIZ, "midia", vsl, "pedidos-fal.log");
const { rodar, baixar } = await import("./fal.mjs");
const out = await rodar("minimax/h3-max-turbo/text-to-video", { prompt, duration: Number(seg), resolution: "768P", aspect_ratio: formatoDa(vsl) });
await baixar(out.video.url, join(pasta, `${nome}.mp4`));
appendFileSync(join(pasta, "PROMPTS.md"), `\n## ${nome} (${seg}s, H3 Max Turbo 768P)\n${prompt}\n`);
const pub = join(EDITOR, "public", "vsl", vsl);
mkdirSync(pub, { recursive: true });
copyFileSync(join(pasta, `${nome}.mp4`), join(pub, `${nome}.mp4`));
anotarGasto(vsl, `B-roll ${nome}: H3 Max Turbo 768P ${seg}s = US$ ${(Number(seg) * PRECO).toFixed(2)}`);
console.log(`✓ broll-ia/${nome}.mp4 → public/vsl/${vsl}/${nome}.mp4`);
