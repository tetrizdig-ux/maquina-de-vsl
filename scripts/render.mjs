// Renderiza a VSL e masteriza o áudio (-14 LUFS, o volume das plataformas). Cada render vira uma versão nova.
// Uso: node scripts/render.mjs <vsl>          → out/<vsl>_v<N>.mp4
//      node scripts/render.mjs <vsl> --de=30 --ate=60   (só um trecho, pra conferir; vai pra out/<vsl>_trecho.mp4)
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { RAIZ, formatoDa, lerFlags, remotion, rodar } from "./comum.mjs";

const vsl = process.argv[2];
if (!vsl) throw new Error("uso: node scripts/render.mjs <vsl> [--de=s --ate=s]");
formatoDa(vsl); // confere que existe
const { de, ate } = lerFlags(process.argv.slice(3));
const OUT = join(RAIZ, "out");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(RAIZ, "midia", vsl), { recursive: true });
const bruto = join(RAIZ, "midia", vsl, "bruto.mp4");
const trecho = de !== undefined || ate !== undefined;
const frames = trecho ? [`--frames=${Math.round(Number(de ?? 0) * 30)}-${ate !== undefined ? Math.round(Number(ate) * 30) - 1 : ""}`] : [];
remotion(["render", "src/index.ts", vsl, bruto, ...frames, "--log=error"]);

const n = readdirSync(OUT).filter((f) => new RegExp(`^${vsl}_v\\d+\\.mp4$`).test(f)).length + 1;
const final = join(OUT, trecho ? `${vsl}_trecho.mp4` : `${vsl}_v${n}.mp4`);
rodar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", bruto, "-c:v", "libx264", "-crf", "18", "-maxrate", "8M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-14:TP=-1.2:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", final]);
if (!existsSync(final)) throw new Error("o master não saiu");
console.log(`✓ ${final}`);
