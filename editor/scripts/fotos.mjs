// Fotos de revisão de uma composição em segundos escolhidos.
// Uso (da raiz): node editor/scripts/fotos.mjs <Id> 1.2 4.5 13 ...  → out/fotos/<Id>_<s>.jpg + out/fotos/<Id>_grade.jpg
// GL=swangle no ambiente se o computador não tiver placa de vídeo (erro de WebGL/OpenGL).
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EDITOR = join(dirname(fileURLToPath(import.meta.url)), "..");
const SAIDA = join(EDITOR, "..", "out", "fotos");
const CLI = join(EDITOR, "node_modules", "@remotion", "cli", "remotion-cli.js");
const [id, ...segs] = process.argv.slice(2);
if (!id || !segs.length) throw new Error("uso: node editor/scripts/fotos.mjs <Id> <segundos...>");
mkdirSync(SAIDA, { recursive: true });
const arqs = segs.map((s) => {
  const out = join(SAIDA, `${id}_${s}.jpg`);
  execFileSync(process.execPath, [CLI, "still", "src/index.ts", id, out, `--frame=${Math.round(Number(s) * 30)}`, `--gl=${process.env.GL || "angle"}`, "--log=error"], { cwd: EDITOR, stdio: "inherit" });
  return out;
});
if (arqs.length > 1) {
  const grade = join(SAIDA, `${id}_grade.jpg`);
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...arqs.flatMap((a) => ["-i", a]), "-filter_complex", `${arqs.map((_, i) => `[${i}]scale=300:-2[v${i}]`).join(";")};${arqs.map((_, i) => `[v${i}]`).join("")}hstack=${arqs.length}`, grade]);
  console.log(`✓ ${arqs.length} fotos + grade → ${grade}`);
} else console.log(`✓ ${arqs[0]}`);
