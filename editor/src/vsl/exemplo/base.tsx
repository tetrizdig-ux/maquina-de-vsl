import React from "react";
import { loadFont as caveat } from "@remotion/google-fonts/Caveat";
import { loadFont as geist } from "@remotion/google-fonts/Geist";
import { loadFont as geistMono } from "@remotion/google-fonts/GeistMono";
import { loadFont as newsreader } from "@remotion/google-fonts/Newsreader";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { Palavra, paginar } from "../../kit/legenda";
import { lerp } from "../../kit/tempo";
import palavrasJson from "./palavras.json";

// EXEMPLO (só pra ler): a base da VSL "Máquina de VSL", do Lucas Pit, com a identidade dele (creme + brilho pêssego,
// cartão branco, laranja, marca-texto). As peças genéricas que nasceram aqui estão em src/kit/pecas.tsx, sem a cara dele.
// A mídia (avatares, voz, B-roll) não vem junto, por isso esta VSL não aparece no editor.

export const FONTE = {
  texto: geist("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin", "latin-ext"] }).fontFamily,
  serifa: newsreader("italic", { weights: ["400", "500"], subsets: ["latin", "latin-ext"] }).fontFamily,
  mao: caveat("normal", { weights: ["600", "700"], subsets: ["latin", "latin-ext"] }).fontFamily,
  mono: geistMono("normal", { weights: ["400", "500"], subsets: ["latin", "latin-ext"] }).fontFamily,
};

export const COR = {
  creme: "#EEEBE7",
  tinta: "#1C1C1B",
  cinza: "#62625F",
  linha: "#D7D7D3",
  cartao: "#FFFFFF",
  laranja: "#D97757",
  laranjaClaro: "#E89478",
  marca: "#F6DF73", // marca-texto
  escuro: "#0A0907",
  escuroTexto: "#F5F1EA",
};

export const DIR = "vsl/vendas"; // avatares, takes, bonecos, studio
export const DIR3 = "vsl/vendas/v3"; // o que é só da v3: ambiente, B-roll, voz regravada
export const palavras = palavrasJson as Palavra[];
export const f = (s: number) => Math.round(s * 30);
export const cobre: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };

// tempo da n-ésima ocorrência de uma palavra na fala
export const em = (palavra: string, n = 1) => {
  const p = palavras.filter((x) => x.w.toLowerCase().replace(/[.,!?]/g, "") === palavra)[n - 1];
  if (!p) throw new Error(`palavra "${palavra}" (${n}ª) não está na fala`);
  return p.s;
};

// em() pra outra fala (outra VSL)
export const emDe = (fala: Palavra[]) => (palavra: string, n = 1) => {
  const p = fala.filter((x) => x.w.toLowerCase().replace(/[.,!?]/g, "") === palavra)[n - 1];
  if (!p) throw new Error(`palavra "${palavra}" (${n}ª) não está na fala`);
  return p.s;
};

// entrada com desaceleração forte (0→1)
export const entra = (t: number, ini: number, dur = 0.35) => lerp(t, [ini, ini + dur], [0, 1]);

// ---------- fundo creme com os brilhos do link na bio ----------
// `desce` empurra só o conteúdo (não o fundo): nas cenas sem a janela, centraliza o que foi desenhado pro topo
export const Creme: React.FC<{ children?: React.ReactNode; t?: number; desce?: number }> = ({ children, t = 0, desce = 0 }) => {
  const d = Math.sin(t * 0.4) * 30;
  return (
    <AbsoluteFill style={{ background: COR.creme, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(closest-side at ${22 + d * 0.1}% 18%, rgba(255,176,120,.42), rgba(255,176,120,0))`,
            `radial-gradient(closest-side at 85% ${40 - d * 0.1}%, rgba(255,206,128,.34), rgba(255,206,128,0))`,
            "radial-gradient(closest-side at 30% 80%, rgba(244,168,160,.26), rgba(244,168,160,0))",
          ].join(","),
        }}
      />
      {desce ? <AbsoluteFill style={{ transform: `translateY(${desce}px)` }}>{children}</AbsoluteFill> : children}
    </AbsoluteFill>
  );
};

export const Escuro: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: COR.escuro, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "radial-gradient(closest-side at 50% 35%, rgba(217,119,87,.22), rgba(217,119,87,0))" }} />
    {children}
  </AbsoluteFill>
);

// ---------- cartão branco (o do link na bio) ----------
export const Cartao: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; e?: number; giro?: number; estilo?: React.CSSProperties }> = ({ x, y, w, h, children, e = 1, giro = 0, estilo }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: COR.cartao,
      borderRadius: 40,
      boxShadow: "0 24px 60px rgba(60,40,20,0.14), 0 2px 6px rgba(60,40,20,0.06)",
      overflow: "hidden",
      opacity: Math.min(1, e * 1.6),
      transform: `translateY(${(1 - e) * 60}px) scale(${0.94 + 0.06 * e}) rotate(${giro}deg)`,
      ...estilo,
    }}
  >
    {children}
  </div>
);

// ---------- celular (moldura simples, tela branca por dentro) ----------
export const Celular: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; e?: number; giro?: number; escala?: number }> = ({ x, y, w, h, children, e = 1, giro = 0, escala = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 70,
      background: "#111",
      padding: 14,
      boxShadow: "0 40px 90px rgba(60,40,20,0.28)",
      opacity: Math.min(1, e * 1.6),
      transform: `translateY(${(1 - e) * 80}px) scale(${(0.92 + 0.08 * e) * escala}) rotate(${giro}deg)`,
    }}
  >
    <div style={{ width: "100%", height: "100%", borderRadius: 56, overflow: "hidden", background: "#fff", position: "relative" }}>{children}</div>
  </div>
);

// ---------- anotação à mão (Caveat) que se escreve ----------
export const Mao: React.FC<{ t: number; ini: number; x: number; y: number; tam?: number; cor?: string; giro?: number; children: string }> = ({ t, ini, x, y, tam = 80, cor = COR.laranja, giro = -4, children }) => {
  const k = lerp(t, [ini, ini + 0.35], [0, 1]);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: FONTE.mao, fontWeight: 700, fontSize: tam, color: cor, transform: `rotate(${giro}deg)`, clipPath: `inset(-20% ${100 - k * 100}% -20% -5%)`, whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};

// traço à mão (svg path desenhado): seta, X, sublinhado
export const Traco: React.FC<{ t: number; ini: number; d: string; dur?: number; cor?: string; largura?: number }> = ({ t, ini, d, dur = 0.3, cor = COR.laranja, largura = 10 }) => {
  const k = lerp(t, [ini, ini + dur], [0, 1]);
  if (k <= 0) return null;
  return <path d={d} fill="none" stroke={cor} strokeWidth={largura} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />;
};

// ---------- avatar recortado sobre o ambiente (momentos em que ele convence) ----------
export const AvatarAmbiente: React.FC<{ id: string; escala: number; desde?: number; origem?: string; dir?: string }> = ({ id, escala, desde = 0, origem = "50% 38%", dir = DIR }) => (
  <AbsoluteFill style={{ background: COR.escuro }}>
    <AbsoluteFill style={{ transform: `scale(${1.04 + (escala - 1) * 0.35})`, transformOrigin: origem }}>
      <Img src={staticFile(`${DIR3}/ambiente.jpg`)} style={cobre} />
    </AbsoluteFill>
    <AbsoluteFill style={{ transform: `scale(${escala})`, transformOrigin: origem, filter: "drop-shadow(0 22px 36px rgba(40,20,10,0.35))" }}>
      <OffthreadVideo transparent muted src={staticFile(`${dir}/${id}.webm`)} trimBefore={f(desde)} style={cobre} />
    </AbsoluteFill>
  </AbsoluteFill>
);

// ---------- janela com quebra: conteúdo em cima, ele no painel com o ambiente, a cabeça passando por cima ----------
export const PAINEL = { x: 60, topo: 1180, raio: 56 };
export const Janela: React.FC<{ id: string; desde?: number; e?: number; dir?: string; children: React.ReactNode }> = ({ id, desde = 0, e = 1, dir = DIR, children }) => {
  const { x, topo, raio } = PAINEL;
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{ transform: `translateY(${(1 - e) * 760}px)` }}>
        <div style={{ position: "absolute", left: x, right: x, top: topo, bottom: -raio, borderRadius: raio, overflow: "hidden", boxShadow: "0 -12px 50px rgba(60,40,20,0.2)" }}>
          <Img src={staticFile(`${DIR3}/ambiente.jpg`)} style={{ ...cobre, transform: "scale(1.2)", transformOrigin: "50% 30%" }} />
        </div>
        <AbsoluteFill style={{ clipPath: `inset(${topo - 330}px ${x}px 0px ${x}px)`, filter: "drop-shadow(0 14px 26px rgba(40,20,10,0.35))" }}>
          <AbsoluteFill style={{ transform: "translateY(590px) scale(0.8)", transformOrigin: "50% 0%" }}>
            <OffthreadVideo transparent muted src={staticFile(`${dir}/${id}.webm`)} trimBefore={f(desde)} style={cobre} />
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- legenda: bloco branco como a headline dos reels dele, palavra falada em laranja ----------
export const Legenda: React.FC<{ t: number; y: number; ocultar: [number, number][]; fala?: Palavra[] }> = ({ t, y, ocultar, fala = palavras }) => {
  const paginas = React.useMemo(() => paginar(fala, [], 18, 3), [fala]);
  if (ocultar.some(([a, b]) => t >= a && t < b)) return null;
  const pg = paginas.find((p) => t >= p.ini - 0.07 && t < p.fim);
  if (!pg) return null;
  return (
    // margens iguais dos dois lados: legenda centralizada de verdade (nota do Lucas, 15/10)
    <div style={{ position: "absolute", left: 90, right: 90, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#FBFBFB", borderRadius: 20, padding: "12px 28px 16px", display: "flex", gap: 16, fontFamily: FONTE.texto, fontWeight: 800, fontSize: 62, letterSpacing: -1.5, boxShadow: "0 10px 30px rgba(40,20,10,0.18)" }}>
        {pg.ps.map((p, i) => {
          const prox = pg.ps[i + 1];
          const ativa = t >= p.s - 0.07 && (!prox || t < prox.s - 0.07);
          return (
            <span key={i} style={{ color: ativa ? COR.laranja : COR.tinta }}>
              {p.w.replace(/[,.]$/, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};
