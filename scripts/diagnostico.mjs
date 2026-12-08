// Confere se a máquina está pronta: sistema, ferramentas, editor, chaves, voz clonada, gravação de base e marca.
// Uso: node scripts/diagnostico.mjs [--json]
// Sai com código 0 se está tudo pronto, 1 se falta algo (cada item diz como resolver).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statfsSync } from "node:fs";
import { platform, release, totalmem } from "node:os";
import { join } from "node:path";
import { EDITOR, RAIZ, carregarEnv } from "./comum.mjs";

carregarEnv();
const itens = [];
const add = (grupo, nome, ok, detalhe, comoResolver) => itens.push({ grupo, nome, ok, detalhe, comoResolver });

const versao = (cmd, args = ["--version"]) => {
  try {
    return execFileSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"] }).toString().trim().split("\n")[0];
  } catch {
    return null;
  }
};

// comando de instalação certo pro sistema da pessoa
const SO = { darwin: "mac", win32: "win", linux: "linux" }[platform()];
const dica = (d) => d[SO] ?? d.linux;

// sistema
const nomeSO = { mac: "macOS", win: "Windows", linux: "Linux" }[SO];
const versaoSO = SO === "mac" ? versao("sw_vers", ["-productVersion"]) : release();
add("Sistema", "Sistema operacional", !!SO, nomeSO ? `${nomeSO} ${versaoSO ?? ""}`.trim() : platform(), "A máquina roda em Mac, Windows e Linux.");
const ram = totalmem() / 2 ** 30;
add("Sistema", "Memória", ram >= 7.5, `${Math.round(ram)} GB`, "Com menos de 8 GB o render fica instável. Feche outros programas antes de renderizar.");
try {
  const fs = statfsSync(RAIZ);
  const livre = (fs.bavail * fs.bsize) / 2 ** 30;
  add("Sistema", "Disco livre", livre >= 10, `${Math.round(livre)} GB`, "Libere pelo menos 10 GB: avatares e renders ocupam espaço (dá pra apagar midia/ e out/ de VSLs antigas).");
} catch {}

// ferramentas
const node = process.versions.node;
add("Ferramentas", "Node.js", Number(node.split(".")[0]) >= 20, `v${node}`, dica({ mac: "brew install node", win: "winget install OpenJS.NodeJS.LTS", linux: "instale o Node 20 ou mais novo em https://nodejs.org ou pelo nvm" }));
const ff = versao("ffmpeg", ["-version"]);
add("Ferramentas", "ffmpeg", !!ff, ff ? (ff.match(/version (\S+)/)?.[1] ?? "ok").split("-")[0] : "não encontrado", dica({ mac: "brew install ffmpeg", win: "winget install Gyan.FFmpeg", linux: "sudo apt install ffmpeg   (ou o gerenciador da sua distro)" }));
const ffp = versao("ffprobe", ["-version"]);
add("Ferramentas", "ffprobe", !!ffp, ffp ? "ok" : "não encontrado", "vem junto com o ffmpeg: instale o ffmpeg");
const uv = versao("uv");
add("Ferramentas", "uv (recorte do fundo)", !!uv, uv ?? "não encontrado", dica({ mac: "brew install uv", win: 'powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"', linux: "curl -LsSf https://astral.sh/uv/install.sh | sh" }) + "   (depois feche e abra o terminal)");

// editor
const nm = existsSync(join(EDITOR, "node_modules", "remotion"));
add("Editor", "Dependências do editor", nm, nm ? "instaladas" : "faltando", "npm ci --prefix editor");
const skillsRemotion = existsSync(join(RAIZ, ".claude", "skills", "remotion-best-practices"));
add("Editor", "Skills do Remotion", skillsRemotion, skillsRemotion ? "instaladas" : "faltando", "npx -y skills add remotion-dev/skills --skill '*' -a claude-code -y --copy");

// chaves
const el = process.env.ELEVENLABS_API_KEY;
const vozId = process.env.ELEVENLABS_VOICE_ID;
if (!el) {
  add("Contas", "Chave do ElevenLabs", false, "sem ELEVENLABS_API_KEY no .env", "Crie em https://elevenlabs.io/app/settings/api-keys e coloque no .env (veja o .env.exemplo).");
} else {
  try {
    const r = await fetch("https://api.elevenlabs.io/v1/models", { headers: { "xi-api-key": el }, signal: AbortSignal.timeout(10000) });
    add("Contas", "Chave do ElevenLabs", r.ok, r.ok ? "válida" : `recusada (HTTP ${r.status})`, "Confira se a chave no .env está completa, sem espaço nem aspas.");
    if (r.ok && vozId) {
      const v = await fetch(`https://api.elevenlabs.io/v1/voices/${vozId}`, { headers: { "xi-api-key": el }, signal: AbortSignal.timeout(10000) });
      const nomeVoz = v.ok ? (await v.json()).name : null;
      // sem permissão de leitura de vozes a chave ainda gera a fala: só não dá pra conferir daqui
      add("Contas", "Voz clonada", v.ok || v.status === 401, nomeVoz ?? (v.status === 401 ? "não deu pra conferir (chave sem leitura de vozes)" : `não achei a voz (HTTP ${v.status})`), "Confira o ELEVENLABS_VOICE_ID no .env, ou clone de novo: node scripts/clonar-voz.mjs <gravação>");
    }
  } catch (e) {
    add("Contas", "Chave do ElevenLabs", false, `não funcionou (${e.message})`, "Confira a internet e a chave no .env.");
  }
}
if (!vozId) add("Contas", "Voz clonada", false, "sem ELEVENLABS_VOICE_ID no .env", "Rode /comecar: ele clona a tua voz a partir da gravação de base.");
const fal = process.env.FAL_KEY;
if (!fal) {
  add("Contas", "Chave da fal", false, "sem FAL_KEY no .env", "Crie em https://fal.ai/dashboard/keys, ponha crédito em https://fal.ai/dashboard/billing e coloque no .env.");
} else {
  try {
    // pedir um endereço de upload não gasta nada e só funciona com chave válida
    const r = await fetch("https://rest.alpha.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3", {
      method: "POST",
      headers: { Authorization: `Key ${fal}`, "Content-Type": "application/json" },
      body: JSON.stringify({ content_type: "text/plain", file_name: "teste.txt" }),
      signal: AbortSignal.timeout(10000),
    });
    const motivo = r.ok ? "" : ((await r.json().catch(() => ({}))).detail ?? "");
    const semSaldo = /balance/i.test(motivo);
    add(
      "Contas",
      semSaldo ? "Saldo da fal" : "Chave da fal",
      r.ok,
      r.ok ? "válida (o saldo aparece em fal.ai/dashboard/billing)" : semSaldo ? "acabou o saldo" : `recusada (HTTP ${r.status})`,
      semSaldo ? "Coloque crédito em https://fal.ai/dashboard/billing (uns US$ 10–20 fazem uma VSL com avatar)." : "Confira se a chave no .env está completa (formato id:segredo), sem espaço nem aspas.",
    );
  } catch (e) {
    add("Contas", "Chave da fal", false, `não funcionou (${e.message})`, "Confira a internet e a chave no .env.");
  }
}

// a pessoa
const fotos = existsSync(join(RAIZ, "midia", "base", "fotos")) ? readdirSync(join(RAIZ, "midia", "base", "fotos")).filter((f) => /\.(jpe?g|png)$/i.test(f)) : [];
add("Você", "Fotos do avatar", fotos.length >= 3, fotos.length ? `${fotos.length} fotos em midia/base/fotos/` : "nenhuma", "Grave a gravação de base (guias/gravar-o-rosto.md) e rode /comecar: ele escolhe as fotos com você.");
const marca = existsSync(join(RAIZ, "marca.md"));
add("Você", "Marca", marca, marca ? readFileSync(join(RAIZ, "marca.md"), "utf8").match(/^# (.+)/m)?.[1] ?? "marca.md" : "falta o marca.md", "Rode /comecar no Claude Code: ele conversa com você e cria o marca.md.");
const marcaTs = existsSync(join(EDITOR, "src", "vsl", "marca.ts"));
add("Você", "Marca no editor", marcaTs, marcaTs ? "editor/src/vsl/marca.ts" : "faltando", "Peça ao Claude pra passar o marca.md pro editor (editor/src/vsl/marca.ts).");

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(itens, null, 1));
} else {
  let grupo = "";
  for (const i of itens) {
    if (i.grupo !== grupo) console.log(`\n${(grupo = i.grupo)}`);
    console.log(`  ${i.ok ? "✓" : "✗"} ${i.nome.padEnd(24)} ${i.detalhe ?? ""}`);
    if (!i.ok) console.log(`    → ${i.comoResolver}`);
  }
  const faltam = itens.filter((i) => !i.ok).length;
  console.log(faltam ? `\n${faltam} item(ns) pra resolver.` : "\n✓ Tudo pronto. Diga ao Claude qual VSL você quer fazer, ou digite /vsl.");
}
process.exit(itens.some((i) => !i.ok) ? 1 : 0);
