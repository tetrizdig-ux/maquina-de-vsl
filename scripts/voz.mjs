// Gera a narração da VSL com a voz clonada (ElevenLabs v4) e o tempo de cada palavra.
// Uso: node scripts/voz.mjs <vsl> [--custo]    (lê vsl/<vsl>/roteiro.txt; --custo só mostra quanto gasta do plano)
// Saída: midia/<vsl>/{voz.mp3, palavras.json} — palavras no formato do kit: { w, s, e }
//        e já copia pro editor: public/vsl/<vsl>/voz.mp3 e src/vsl/<vsl>/palavras.json
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EDITOR, RAIZ, anotarGasto, carregarEnv } from "./comum.mjs";

carregarEnv();
const vsl = process.argv[2];
if (!vsl) throw new Error("uso: node scripts/voz.mjs <vsl>");
const pasta = join(RAIZ, "midia", vsl);
mkdirSync(pasta, { recursive: true });
const texto = readFileSync(join(RAIZ, "vsl", vsl, "roteiro.txt"), "utf8").trim();

// pronúncia: o ElevenLabs recebe a forma falada (scripts/pronuncia.json); a legenda volta pra forma escrita
const { _, ...PRONUNCIA } = JSON.parse(readFileSync(join(RAIZ, "scripts", "pronuncia.json"), "utf8"));
const ESCRITA = Object.fromEntries(Object.entries(PRONUNCIA).map(([e, f]) => [f.toLowerCase(), e]));
const falado = Object.entries(PRONUNCIA).reduce((t, [e, f]) => t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${e}(?![\\p{L}\\p{N}])`, "gu"), f), texto);
const escrever = (w) => w.replace(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u, (m, a, nucleo, b) => a + (ESCRITA[nucleo.toLowerCase()] ?? nucleo) + b);
if (!texto) throw new Error(`vsl/${vsl}/roteiro.txt está vazio`);
// o ElevenLabs desconta do plano por caractere enviado (confira a taxa do modelo no painel); refazer a voz inteira gasta de novo
console.log(`custo: ${falado.length} caracteres do plano do ElevenLabs`);
if (process.argv.includes("--custo")) process.exit(0);
const { ELEVENLABS_API_KEY: chave, ELEVENLABS_VOICE_ID: voz } = process.env;
if (!chave || !voz) throw new Error("faltam ELEVENLABS_API_KEY e ELEVENLABS_VOICE_ID no .env");

const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz}/with-timestamps?output_format=mp3_44100_128`, {
  method: "POST",
  headers: { "xi-api-key": chave, "Content-Type": "application/json" },
  body: JSON.stringify({ text: falado, model_id: "eleven_v4", language_code: "pt" }),
});
const j = await r.json();
if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${JSON.stringify(j).slice(0, 400)}`);
writeFileSync(join(pasta, "voz.mp3"), Buffer.from(j.audio_base64, "base64"));

// junta os caracteres em palavras (o ElevenLabs devolve o tempo de cada caractere)
const a = j.alignment;
const palavras = [];
let p = null;
a.characters.forEach((c, i) => {
  if (/\s/.test(c)) {
    if (p) palavras.push(p);
    p = null;
    return;
  }
  p ??= { w: "", s: a.character_start_times_seconds[i] };
  p.w += c;
  p.e = a.character_end_times_seconds[i];
});
if (p) palavras.push(p);
writeFileSync(join(pasta, "palavras.json"), JSON.stringify(palavras.map((x) => ({ ...x, w: escrever(x.w), s: +x.s.toFixed(3), e: +x.e.toFixed(3) }))));
for (const d of [join(EDITOR, "public", "vsl", vsl), join(EDITOR, "src", "vsl", vsl)]) mkdirSync(d, { recursive: true });
copyFileSync(join(pasta, "voz.mp3"), join(EDITOR, "public", "vsl", vsl, "voz.mp3"));
copyFileSync(join(pasta, "palavras.json"), join(EDITOR, "src", "vsl", vsl, "palavras.json"));
anotarGasto(vsl, `voz ElevenLabs: ${falado.length} caracteres (créditos do plano)`);
console.log(`✓ voz.mp3 + ${palavras.length} palavras (${palavras.at(-1).e.toFixed(1)}s) · ${texto.length} caracteres`);
