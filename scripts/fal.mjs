// Cliente mínimo da fal: sobe arquivo local, roda na fila e baixa o resultado.
// Todo pedido enviado vai pro log (FAL_PEDIDOS) na hora, pra dar pra cancelar se precisar.
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
const PEDIDOS = process.env.FAL_PEDIDOS || "pedidos-fal.log";
import { basename, extname } from "node:path";
const KEY = process.env.FAL_KEY;
const H = { Authorization: `Key ${KEY}` };
const TIPOS = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".mp4": "video/mp4", ".webm": "video/webm" };
export async function subir(arq) {
  const content_type = TIPOS[extname(arq).toLowerCase()] || "application/octet-stream";
  const r = await fetch("https://rest.alpha.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3", { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ content_type, file_name: basename(arq) }) });
  if (!r.ok) throw new Error(`upload initiate ${r.status}: ${await r.text()}`);
  const { upload_url, file_url } = await r.json();
  const p = await fetch(upload_url, { method: "PUT", headers: { "Content-Type": content_type }, body: readFileSync(arq) });
  if (!p.ok) throw new Error(`upload put ${p.status}: ${await p.text()}`);
  return file_url;
}
export async function rodar(endpoint, input, { log = true } = {}) {
  const t0 = Date.now();
  const r = await fetch(`https://queue.fal.run/${endpoint}`, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify(input) });
  const sub = await r.json();
  if (!r.ok) throw new Error(`${endpoint} submit ${r.status}: ${JSON.stringify(sub).slice(0, 500)}`);
  appendFileSync(PEDIDOS, `${new Date().toISOString()} ${endpoint} ${sub.request_id} ${sub.cancel_url}\n`);
  console.log(`→ enviado ${endpoint} (${sub.request_id})`);
  for (;;) {
    await new Promise((ok) => setTimeout(ok, 4000));
    const s = await (await fetch(sub.status_url, { headers: H })).json();
    if (s.status === "COMPLETED") break;
    if (s.status !== "IN_QUEUE" && s.status !== "IN_PROGRESS") throw new Error(`${endpoint} status ${JSON.stringify(s).slice(0, 500)}`);
  }
  const res = await fetch(sub.response_url, { headers: H });
  const out = await res.json();
  if (!res.ok) throw new Error(`${endpoint} result ${res.status}: ${JSON.stringify(out).slice(0, 800)}`);
  if (log) console.log(`✓ ${endpoint} em ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  return out;
}
export async function baixar(url, destino) {
  writeFileSync(destino, Buffer.from(await (await fetch(url)).arrayBuffer()));
  return destino;
}
