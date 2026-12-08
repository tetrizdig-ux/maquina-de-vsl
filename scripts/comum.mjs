// Utilidades dos scripts da VSL. Tudo roda a partir da raiz da pasta (node scripts/...).
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
export const EDITOR = join(RAIZ, "editor");

export const rodar = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: opts.silencioso ? "pipe" : "inherit", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} falhou (${r.status}): ${r.stderr?.toString().slice(-800) ?? ""}`);
  return r;
};

export const duracao = (arquivo) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arquivo]).toString().trim());

export const carregarEnv = () => {
  const p = join(RAIZ, ".env");
  if (!existsSync(p)) return;
  for (const linha of readFileSync(p, "utf8").split("\n")) {
    const m = linha.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
};

// Remotion pela CLI do próprio editor (sem npx: assim roda igual no Mac, Windows e Linux).
// GL=swangle no ambiente troca o desenho por GPU emulada em software (computador sem placa de vídeo, Linux).
export const remotion = (args, opts = {}) =>
  rodar(process.execPath, [join(EDITOR, "node_modules", "@remotion", "cli", "remotion-cli.js"), ...args, `--gl=${process.env.GL || "angle"}`], { cwd: EDITOR, ...opts });

// Formato da VSL (9:16 ou 16:9), lido do registro dela em editor/src/vsl/<vsl>/index.tsx.
export const formatoDa = (vsl) => {
  const p = join(EDITOR, "src", "vsl", vsl, "index.tsx");
  if (!existsSync(p)) throw new Error(`a VSL "${vsl}" não existe: crie com node scripts/nova.mjs ${vsl}`);
  return readFileSync(p, "utf8").match(/formato:\s*"(9:16|16:9)"/)?.[1] ?? "9:16";
};

// --chave=valor e --flag → { chave: "valor", flag: true }
export const lerFlags = (args) =>
  Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => { const [k, v = true] = a.slice(2).split("="); return [k, v]; }));

// Todo gasto em API vai pro midia/<vsl>/gastos.log, pra saber quanto cada VSL custou.
export const anotarGasto = (vsl, linha) => {
  const pasta = join(RAIZ, "midia", vsl);
  mkdirSync(pasta, { recursive: true });
  appendFileSync(join(pasta, "gastos.log"), `${new Date().toISOString().slice(0, 16).replace("T", " ")} ${linha}\n`);
};
