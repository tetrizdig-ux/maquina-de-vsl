// Gera o avatar falando SÓ nas janelas em que ele aparece na VSL (MiniMax H3 Max via fal).
// Uso: node scripts/avatar.mjs <vsl> [--so=a1,a3] [--res=768P] [--custo] [--sem-recorte]
//   vsl/<vsl>/avatar.json: [{ id, de, ate, foto }] (segundos da voz.mp3; foto relativa a midia/, ex. "base/fotos/q40.jpg")
// Saída: midia/<vsl>/avatar/<id>.mp4 (só a janela, sem áudio) e, recortado com fundo transparente,
//        editor/public/vsl/<vsl>/<id>.webm (recortar.py, roda no computador).
// O H3 pede no mínimo 5s de áudio: janela curta vai com a fala vizinha e depois é aparada.
// --custo só mostra a conta, sem gastar nada.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { EDITOR, RAIZ, anotarGasto, carregarEnv, duracao, lerFlags, rodar } from "./comum.mjs";

carregarEnv();
const [vsl, ...resto] = process.argv.slice(2);
if (!vsl) throw new Error("uso: node scripts/avatar.mjs <vsl> [--so=a1,a3] [--res=768P] [--custo] [--sem-recorte]");
const flags = lerFlags(resto);
const pasta = join(RAIZ, "midia", vsl);
const dir = join(pasta, "avatar");
mkdirSync(dir, { recursive: true });
process.env.FAL_PEDIDOS = join(pasta, "pedidos-fal.log");
const { subir, rodar: fal, baixar } = await import("./fal.mjs");

// H3 Max: mínimo de 5s de áudio; US$ por segundo gerado depende da resolução, ×1,2 acima de 15s.
// (a API de preço da fal só devolve os 0,05 do 480P: a tabela vem da página do modelo, 15/10/2026)
const MIN = 5, PRECOS = { "480P": 0.05, "768P": 0.08, "1080P": 0.16, "2K": 0.32 };
const RES = flags.res || "768P", PRECO = PRECOS[RES];
if (!PRECO) throw new Error(`--res tem que ser ${Object.keys(PRECOS).join(", ")}`);
const total = duracao(join(pasta, "voz.mp3"));
const janelas = JSON.parse(readFileSync(join(RAIZ, "vsl", vsl, "avatar.json"), "utf8")).filter((j) => !flags.so || flags.so.split(",").includes(j.id));
for (const j of janelas) if (!existsSync(join(RAIZ, "midia", j.foto))) throw new Error(`${j.id}: a foto midia/${j.foto} não existe`);

// recorte de áudio que vai pro H3: a janela, crescida pros dois lados até dar 5s
const plano = janelas.map((j) => {
  const dur = Math.max(MIN, j.ate - j.de);
  const sobra = dur - (j.ate - j.de);
  // cresce pra frente quando a janela está no fim da voz (o apad completa com silêncio)
  const ini = Math.max(0, j.ate >= total - 0.5 ? j.de : j.de - sobra / 2);
  return { ...j, ini, dur, offset: j.de - ini };
});
const custo = plano.reduce((s, p) => s + p.dur * PRECO * (p.dur > 15 ? 1.2 : 1), 0);
console.log(plano.map((p) => `${p.id}: janela ${p.de}–${p.ate}s · gera ${p.dur.toFixed(1)}s (áudio ${p.ini.toFixed(2)}–${(p.ini + p.dur).toFixed(2)})`).join("\n"));
console.log(`custo: ${plano.length} × H3 Max ${RES} (US$ ${PRECO}/s) = US$ ${custo.toFixed(2)}`);
if (flags.custo) process.exit(0);

await Promise.all(
  plano.map(async (p) => {
    const audio = join(dir, `${p.id}-voz.mp3`);
    // apad: se a janela passa do fim da voz, completa com silêncio
    rodar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", `${p.ini}`, "-i", join(pasta, "voz.mp3"), "-af", `apad=whole_dur=${p.dur}`, "-t", `${p.dur}`, "-c:a", "libmp3lame", "-b:a", "128k", audio]);
    const [image_url, audio_url] = await Promise.all([subir(join(RAIZ, "midia", p.foto)), subir(audio)]);
    const out = await fal("minimax/h3-max/lip-sync/image-to-video", { image_url, audio_url, resolution: RES });
    const bruto = join(dir, `${p.id}-bruto.mp4`);
    await baixar(out.video.url, bruto);
    // apara só a janela (sem áudio: a voz da VSL vem inteira do voz.mp3)
    rodar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", `${p.offset}`, "-i", bruto, "-t", `${p.ate - p.de}`, "-an", "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", join(dir, `${p.id}.mp4`)]);
    console.log(`  → avatar/${p.id}.mp4`);
  }),
);
anotarGasto(vsl, `avatar ${plano.map((p) => p.id).join(",")}: H3 Max ${RES} ${plano.reduce((s, p) => s + p.dur, 0).toFixed(1)}s = US$ ${custo.toFixed(2)}`);
if (flags["sem-recorte"]) process.exit(0);

// recorte do fundo, um clipe por vez (CPU, ~18s por segundo de vídeo; de graça)
const pub = join(EDITOR, "public", "vsl", vsl);
mkdirSync(pub, { recursive: true });
for (const p of plano) {
  if (!existsSync(join(dir, `${p.id}.mp4`))) continue;
  rodar("uv", ["run", "-q", "--with", "onnxruntime", "--with", "numpy", "python", join(RAIZ, "scripts", "recortar.py"), join(dir, `${p.id}.mp4`), join(pub, `${p.id}.webm`), join(dir, `${p.id}-previa.mp4`)]);
}
