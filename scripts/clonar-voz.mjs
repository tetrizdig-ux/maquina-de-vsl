// Clona a voz da pessoa no ElevenLabs (Instant Voice Clone) a partir da gravação de base ou de qualquer áudio limpo,
// e grava o ID da voz no .env. Precisa de plano pago no ElevenLabs (o Starter já clona); não cobra nada à parte.
// Uso: node scripts/clonar-voz.mjs <video-ou-audio> [--nome="Minha voz"]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { RAIZ, carregarEnv, duracao, lerFlags, rodar } from "./comum.mjs";

carregarEnv();
const arq = process.argv[2];
if (!arq) throw new Error('uso: node scripts/clonar-voz.mjs <video-ou-audio> [--nome="Minha voz"]');
const { nome = "Minha voz (Máquina de VSL)" } = lerFlags(process.argv.slice(3));
const chave = process.env.ELEVENLABS_API_KEY;
if (!chave) throw new Error("falta ELEVENLABS_API_KEY no .env");

// só a voz, em mono, sem o vídeo
const pasta = join(RAIZ, "midia", "base");
mkdirSync(pasta, { recursive: true });
const audio = join(pasta, "voz-base.mp3");
rodar("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", arq, "-vn", "-ac", "1", "-ar", "44100", "-b:a", "192k", audio]);
const seg = duracao(audio);
if (seg < 30) console.log(`! o áudio tem ${seg.toFixed(0)}s: com menos de 1 minuto o clone fica menos parecido`);

const form = new FormData();
form.append("name", String(nome));
form.append("remove_background_noise", "true");
form.append("files", new Blob([readFileSync(audio)], { type: "audio/mpeg" }), "voz-base.mp3");
const r = await fetch("https://api.elevenlabs.io/v1/voices/add", { method: "POST", headers: { "xi-api-key": chave }, body: form });
const j = await r.json().catch(() => ({}));
if (!r.ok) {
  console.error(`✗ o ElevenLabs recusou (${r.status}): ${JSON.stringify(j).slice(0, 300)}`);
  console.error("  Se for permissão: a chave precisa do acesso a Voices (escrita). Se for plano: clonar exige plano pago.");
  console.error(`  Dá pra clonar no site também (Voices → Add voice → Instant Voice Clone) subindo o arquivo ${audio}, e colar o ID da voz no .env.`);
  process.exit(1);
}

// grava (ou troca) o ELEVENLABS_VOICE_ID no .env
const env = join(RAIZ, ".env");
const atual = existsSync(env) ? readFileSync(env, "utf8") : "";
const linha = `ELEVENLABS_VOICE_ID=${j.voice_id}`;
writeFileSync(env, /^ELEVENLABS_VOICE_ID=.*$/m.test(atual) ? atual.replace(/^ELEVENLABS_VOICE_ID=.*$/m, linha) : `${atual.trimEnd()}\n${linha}\n`.trimStart());
console.log(`✓ voz "${nome}" clonada (${seg.toFixed(0)}s de áudio) · ID salvo no .env${j.requires_verification ? " · o ElevenLabs pediu verificação: confira o e-mail/app" : ""}`);

// uma frase curta pra pessoa ouvir a voz clonada na hora (~90 caracteres do plano)
const frase = "Oi! Essa é a minha voz, só que clonada. A partir de agora, qualquer roteiro sai falado por mim.";
const t = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${j.voice_id}?output_format=mp3_44100_128`, {
  method: "POST",
  headers: { "xi-api-key": chave, "Content-Type": "application/json" },
  body: JSON.stringify({ text: frase, model_id: "eleven_v4", language_code: "pt" }),
});
if (t.ok) {
  writeFileSync(join(pasta, "teste-voz.mp3"), Buffer.from(await t.arrayBuffer()));
  console.log(`✓ frase de teste: ${join(pasta, "teste-voz.mp3")}`);
} else console.log(`! a voz foi clonada, mas a frase de teste falhou (${t.status}): ${(await t.text()).slice(0, 200)}`);
