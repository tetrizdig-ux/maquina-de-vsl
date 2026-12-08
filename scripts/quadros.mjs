// Tira quadros da gravação de base pra escolher as fotos do avatar (uma pose por aparição).
// Uso: node scripts/quadros.mjs <video> [--cada=1]   → midia/base/quadros/q<segundo>.jpg + midia/base/quadros/grade-<n>.jpg
// Depois de escolher, copie as boas pra midia/base/fotos/ (o avatar.json aponta pra lá: "foto": "base/fotos/q40.jpg").
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { RAIZ, duracao, lerFlags, rodar } from "./comum.mjs";

const video = process.argv[2];
if (!video) throw new Error("uso: node scripts/quadros.mjs <video> [--cada=1]");
const { cada = 1 } = lerFlags(process.argv.slice(3));
const pasta = join(RAIZ, "midia", "base", "quadros");
rmSync(pasta, { recursive: true, force: true });
mkdirSync(pasta, { recursive: true });
mkdirSync(join(RAIZ, "midia", "base", "fotos"), { recursive: true });
const total = duracao(video);
for (let s = 1; s < total - 0.5; s += Number(cada)) {
  // -noautorotate desligado de propósito: o ffmpeg já aplica a rotação do celular
  rodar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", `${s}`, "-i", video, "-frames:v", "1", "-q:v", "2", join(pasta, `q${s}.jpg`)]);
}
// grades de 4×3 com o segundo escrito, pra olhar de uma vez
const arqs = readdirSync(pasta).filter((f) => /^q[\d.]+\.jpg$/.test(f)).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
for (let i = 0; i < arqs.length; i += 12) {
  const lote = arqs.slice(i, i + 12);
  const ent = lote.flatMap((a) => ["-i", join(pasta, a)]);
  const esc = lote.map((a, k) => `[${k}]scale=270:-2,drawtext=text='${a.slice(1, -4)}s':x=10:y=10:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.6[v${k}]`).join(";");
  const vazios = 12 - lote.length;
  const preenche = vazios ? `;${Array.from({ length: vazios }, (_, k) => `color=black:s=270x480:d=1,format=yuvj420p[p${k}]`).join(";")}` : "";
  const todos = [...lote.map((_, k) => `[v${k}]`), ...Array.from({ length: vazios }, (_, k) => `[p${k}]`)].join("");
  const grade = (filtro) => rodar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...ent, "-filter_complex", `${filtro}${preenche};${todos}xstack=inputs=12:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0|0_h0+h4|w0_h0+h4|w0+w1_h0+h4|w0+w1+w2_h0+h4:fill=black`, "-frames:v", "1", join(pasta, `grade-${i / 12 + 1}.jpg`)], { silencioso: true });
  // ffmpeg sem fonte (sem drawtext): a grade sai sem o segundo escrito, na mesma ordem dos arquivos
  try { grade(esc); } catch { grade(esc.replace(/,drawtext=[^\[]+/g, "")); }
}
console.log(`✓ ${arqs.length} quadros em midia/base/quadros/ (${Math.ceil(arqs.length / 12)} grade(s) pra olhar)`);
