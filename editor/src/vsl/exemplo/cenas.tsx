import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Palavra } from "../../kit/legenda";
import { lerp, pop, tremor } from "../../kit/tempo";
import { AvatarAmbiente, COR, Cartao, Celular, Creme, Escuro, FONTE, Mao, Traco, cobre, entra, f } from "./base";
import palavrasJson from "./palavras.json";

// EXEMPLO (só pra ler): as cenas da VSL "Máquina de VSL" (Lucas Pit, 15/10/2026). Plano: vsl/exemplo/plano.md.
// Roteiro: vsl/exemplo/roteiro.txt. Peças e identidade em ./base. Cada cena recebe o tempo absoluto (t) e roda num <Sequence>
// que começa em S.<cena>[0]; vídeo que entra no meio da cena vai num <Sequence> próprio, relativo ao início da cena.

export const fala = palavrasJson as Palavra[];
export const DM = "vsl/maquina"; // avatares e mídia desta VSL
const DV = "vsl/vendas"; // takes, bonecos, mini (da abertura)
const DV3 = "vsl/vendas/v3"; // voz regravada, B-roll do cansado

// tempo da primeira ocorrência de uma palavra depois de um instante
const limpa = (w: string) => w.toLowerCase().replace(/[.,!?:]/g, "");
export const apos = (palavra: string, depois = 0) => {
  const p = fala.find((x) => x.s >= depois && limpa(x.w) === palavra);
  if (!p) throw new Error(`"${palavra}" não aparece depois de ${depois}s`);
  return p.s;
};

// janelas das cenas (s), pelas frases da voz
export const S = {
  abre: [0, 8.6],
  fazer: [8.6, 10.5],
  revela: [10.5, 16.5],
  voz: [16.5, 19.3],
  lado: [19.3, 22.3],
  claude1: [22.3, 29.9],
  promessa: [29.9, 41.8],
  maquina: [41.8, 45.6],
  cafe: [45.6, 49.6],
  bomDemais: [49.6, 59.0], // corta antes do gesto de apontar no fim do a4 (nota do Lucas)
  lucas: [59.0, 66.0], // 59,0–59,7 só o conteúdo; a janela com o a5 sobe em 59,7
  trava: [66.0, 76.8],
  trampo: [76.8, 82.2],
  cansado: [82.2, 84.3],
  parado: [84.3, 88.0],
  ia: [88.0, 90.2],
  bonecos: [90.2, 99.2],
  novo: [99.2, 105.2],
  vozes: [105.2, 110.7],
  onda: [110.7, 116.4],
  comentarios: [116.4, 126.0],
  tres: [126.0, 139.3],
  rosto: [139.3, 153.8],
  edicao: [153.8, 172.6],
  medio: [172.6, 179.2],
  nome: [179.2, 185.1],
  recebe: [185.1, 210.4],
  ancora: [210.4, 221.7],
  preco: [221.7, 235.1],
  paga: [235.1, 241.3],
  garantia: [241.3, 249.2],
  caminhos: [249.2, 263.8],
  botao: [263.8, 267.4],
  duvidas: [267.4, 281.7],
  nicho: [281.7, 288.2],
  fim: [288.2, 299.4],
} as const;
export const DURACAO = 299.4;

const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: x, top: y, ...extra });
const titulo = (tam: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: FONTE.texto, fontWeight: 800, fontSize: tam, letterSpacing: -tam * 0.03, color: COR.tinta, lineHeight: 1.05, ...extra });
const serifa = (tam: number, cor: string = COR.tinta): React.CSSProperties => ({ fontFamily: FONTE.serifa, fontStyle: "italic", fontWeight: 500, fontSize: tam, color: cor, letterSpacing: -tam * 0.02, lineHeight: 1 });
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);
const Seta: React.FC<{ t: number; ini: number; x1: number; y1: number; x2: number; y2: number; cor?: string }> = ({ t, ini, x1, y1, x2, y2, cor }) => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const a = (d: number) => `${x2 - 34 * Math.cos(ang + d)} ${y2 - 34 * Math.sin(ang + d)}`;
  return (
    <>
      <Traco t={t} ini={ini} cor={cor} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + 40} ${(y1 + y2) / 2 - 40}, ${x2} ${y2}`} />
      <Traco t={t} ini={ini + 0.25} cor={cor} d={`M ${a(0.5)} L ${x2} ${y2} L ${a(-0.5)}`} />
    </>
  );
};
const Chip: React.FC<{ txt: string; laranja?: boolean; tam?: number }> = ({ txt, laranja, tam = 34 }) => (
  <div style={{ display: "inline-block", background: laranja ? COR.laranja : COR.tinta, color: "#fff", fontFamily: FONTE.texto, fontWeight: 700, fontSize: tam, padding: "8px 20px", borderRadius: 14 }}>{txt}</div>
);
const Play: React.FC<{ tam?: number }> = ({ tam = 110 }) => (
  <div style={{ width: tam, height: tam, borderRadius: tam / 2, background: COR.laranja, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ width: 0, height: 0, borderLeft: `${tam * 0.34}px solid #fff`, borderTop: `${tam * 0.22}px solid transparent`, borderBottom: `${tam * 0.22}px solid transparent`, marginLeft: tam * 0.09 }} />
  </div>
);
// cartão escuro de terminal (Claude Code)
const Terminal: React.FC<{ x: number; y: number; w: number; h: number; e?: number; titulo?: string; linhas: { t: number; txt: string; cor?: string }[]; agora: number }> = ({ x, y, w, h, e = 1, titulo: tit = "Claude Code", linhas, agora }) => (
  <div style={abs(x, y, { width: w, height: h, borderRadius: 32, background: "#141210", border: "1px solid rgba(255,255,255,0.08)", padding: "26px 32px", boxShadow: "0 30px 80px rgba(0,0,0,0.35)", opacity: Math.min(1, e * 1.6), transform: `translateY(${(1 - e) * 60}px)`, overflow: "hidden" })}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONTE.texto, fontWeight: 700, fontSize: 28, color: COR.laranja, marginBottom: 18 }}>
      <span style={{ fontSize: 34 }}>✻</span> {tit}
    </div>
    {linhas
      .filter((l) => agora >= l.t)
      .map((l, i) => (
        <div key={i} style={{ fontFamily: FONTE.mono, fontSize: 30, lineHeight: 1.5, color: l.cor ?? COR.escuroTexto, whiteSpace: "pre-wrap", opacity: lerp(agora, [l.t, l.t + 0.15], [0, 1]) }}>
          {l.txt}
        </div>
      ))}
  </div>
);

// ---------- 0:00 a 0:08 · celular recebendo vendas → página com o player (conteúdo da janela) ----------
const NOTIFS = [
  { q: 0.1, ti: "Venda aprovada", su: "Seu produto · agora" },
  { q: apos("vende") - 0.05, ti: "Pix recebido", su: "pagamento confirmado" },
  { q: apos("coisa") - 0.05, ti: "Nova venda", su: "Seu produto · agora" },
  { q: apos("internet") - 0.05, ti: "Venda aprovada", su: "Seu produto · agora" },
];
const Bloqueio: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 18%, rgba(232,148,120,0.55), rgba(0,0,0,0) 60%), linear-gradient(#3a2418, #0A0907)", padding: "70px 22px 0" }}>
    <div style={{ textAlign: "center", fontFamily: FONTE.texto, fontWeight: 300, fontSize: 116, letterSpacing: -4, color: "#fff", lineHeight: 1 }}>21:47</div>
    <div style={{ textAlign: "center", fontFamily: FONTE.texto, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,0.75)", marginTop: 8, marginBottom: 40 }}>quarta-feira, 15 de outubro</div>
    <div style={{ display: "flex", flexDirection: "column-reverse", gap: 12 }}>
      {NOTIFS.filter((n) => t >= n.q).map((n, i) => {
        const e = pop(t, n.q, 0.4);
        return (
          <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", background: "rgba(255,255,255,0.88)", borderRadius: 26, padding: "16px 18px", transform: `translateY(${(1 - e) * -30}px) scale(${0.9 + 0.1 * e})`, opacity: Math.min(1, e * 2) }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: COR.laranja, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: FONTE.texto, fontWeight: 800, fontSize: 30 }}>✓</div>
            <div>
              <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 26, color: COR.tinta }}>{n.ti}</div>
              <div style={{ fontFamily: FONTE.texto, fontWeight: 500, fontSize: 21, color: COR.cinza }}>{n.su}</div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
const PaginaVenda: React.FC<{ t: number; tocando: number; vazio?: boolean }> = ({ t, tocando, vazio }) => (
  <div style={{ position: "absolute", inset: 0, background: "#fff", padding: "70px 34px 0" }}>
    <div style={titulo(46, { marginBottom: 16 })}>O método que mudou meu negócio</div>
    <div style={{ height: 14, width: "80%", background: "#ECE9E4", borderRadius: 7, marginBottom: 10 }} />
    <div style={{ height: 14, width: "60%", background: "#ECE9E4", borderRadius: 7, marginBottom: 30 }} />
    <div style={{ position: "relative", height: 330, borderRadius: 24, background: vazio ? "#ECE9E4" : COR.escuro, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {vazio ? (
        <div style={{ fontFamily: FONTE.texto, fontWeight: 600, fontSize: 30, color: COR.cinza }}>vídeo em breve...</div>
      ) : (
        <>
          <div style={{ transform: `scale(${1 + 0.08 * Math.sin(t * 6) * (1 - tocando)})`, opacity: 1 - tocando }}>
            <Play />
          </div>
          <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.2)" }}>
            <div style={{ width: `${70 * tocando}%`, height: "100%", borderRadius: 4, background: COR.laranja }} />
          </div>
        </>
      )}
    </div>
    <div style={{ marginTop: 34, height: 96, borderRadius: 48, background: COR.tinta, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 36 }}>Quero agora</div>
  </div>
);
export const Abre: React.FC<{ t: number }> = ({ t }) => {
  const vsl = apos("vsl");
  const desbloq = lerp(t, [vsl - 0.35, vsl + 0.05], [0, 1]);
  const tocando = lerp(t, [apos("vende", 4) - 0.1, apos("texto") + 0.4], [0, 1]);
  const texto = entra(t, apos("página") - 0.15, 0.35);
  return (
    <Creme t={t}>
      <Celular x={310} y={100} w={460} h={740} giro={-2 + 2 * desbloq}>
        <PaginaVenda t={t} tocando={tocando} />
        {desbloq < 1 && (
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${-100 * desbloq}%)` }}>
            <Bloqueio t={t} />
          </div>
        )}
      </Celular>
      <Mao t={t} ini={vsl + 0.1} x={70} y={300} tam={110}>
        VSL
      </Mao>
      <Svg>
        <Seta t={t} ini={vsl + 0.35} x1={160} y1={440} x2={330} y2={500} />
      </Svg>
      {/* a página de texto, pequena e apagada, do lado */}
      {texto > 0 && (
        <Cartao x={800} y={420} w={220} h={300} e={texto} giro={6} estilo={{ borderRadius: 16, padding: 18, opacity: 0.85 * texto }}>
          {Array.from({ length: 11 }).map((_, i) => (
            <div key={i} style={{ height: 8, width: `${65 + ((i * 23) % 35)}%`, background: "#E3DFD8", borderRadius: 4, marginBottom: 12 }} />
          ))}
        </Cartao>
      )}
      <Mao t={t} ini={apos("texto") - 0.1} x={790} y={740} tam={56} cor={COR.cinza} giro={-6}>
        página de texto
      </Mao>
    </Creme>
  );
};

// ---------- "O problema é fazer." ----------
export const Fazer: React.FC<{ t: number }> = ({ t }) => {
  const q = apos("fazer");
  const k = pop(t, q - 0.05, 0.45);
  const s = tremor(t, q, 8, 0.25);
  return (
    <Escuro>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...serifa(300, COR.escuroTexto), letterSpacing: -8, transform: `translate(${s.x}px, ${s.y - 80}px) scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 2) }}>
          fazer<span style={{ color: COR.laranja, display: "inline-block", transform: `scale(${pop(t, q + 0.35, 0.4)})` }}>.</span>
        </div>
      </AbsoluteFill>
    </Escuro>
  );
};

// ---------- "não precisei gravar nenhuma palavra" (ele grande) ----------
export const Revela: React.FC<{ t: number }> = ({ t }) => {
  const perto = t >= apos("nenhuma");
  return <AvatarAmbiente dir={DM} id="a2" escala={perto ? 1.13 : 1 + 0.03 * lerp(t, [S.revela[0], apos("nenhuma")], [0, 1])} />;
};

// ---------- "Essa voz é a minha, mas é clonada." (conteúdo da janela: a voz gerada de verdade) ----------
export const Voz: React.FC<{ t: number }> = ({ t }) => (
  <Creme t={t}>
    <div style={abs(0, 40, { width: 1080, height: 960 })}>
      <OffthreadVideo muted src={staticFile(`${DV3}/voz.mp4`)} trimBefore={f(1.6)} playbackRate={2.4} style={cobre} />
    </div>
  </Creme>
);

// ---------- "Esse sou eu, mas foi animado por uma IA." (gravação real × IA) ----------
export const Lado: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.lado;
  return (
    <Creme t={t}>
      <Cartao x={60} y={170} w={470} h={930} e={entra(t, ini)} estilo={{ padding: 14 }}>
        <div style={{ width: "100%", height: 800, borderRadius: 28, overflow: "hidden" }}>
          <OffthreadVideo muted src={staticFile(`${DV}/base-lado.mp4`)} style={cobre} />
        </div>
        <div style={{ padding: "16px 6px 0" }}>
          <Chip txt="gravação real" />
        </div>
      </Cartao>
      <Cartao x={550} y={170} w={470} h={930} e={entra(t, ini + 0.12)} estilo={{ padding: 14 }}>
        <div style={{ width: "100%", height: 800, borderRadius: 28, overflow: "hidden" }}>
          <OffthreadVideo muted src={staticFile(`${DM}/a2.mp4`)} trimBefore={f(ini - S.revela[0])} style={cobre} />
        </div>
        <div style={{ padding: "16px 6px 0" }}>
          <Chip txt="IA" laranja />
        </div>
      </Cartao>
    </Creme>
  );
};

// ---------- "a edição inteira… foi o Claude que fez" / "nova onda de editar vídeo com IA" (Studio real + código) ----------
const CODIGO = [
  "export const Revela = ({ t }) => {",
  "  // ele grande no ambiente, punch-in em \"nenhuma\"",
  "  const perto = t >= apos(\"nenhuma\");",
  "  return <AvatarAmbiente id=\"a2\" escala={perto ? 1.13 : 1} />;",
  "};",
];
export const Claude: React.FC<{ t: number; de: number; ate: number; trim: number }> = ({ t, de, ate, trim }) => {
  const n = Math.floor(lerp(t, [de + 0.3, ate - 0.3], [0, CODIGO.length + 0.99]));
  return (
    <Escuro>
      <div style={abs(40, 200, { width: 1000, height: 625, borderRadius: 32, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.08)", transform: `scale(${0.96 + 0.04 * entra(t, de, 0.4)})` })}>
        <OffthreadVideo muted src={staticFile(`${DM}/studio.mp4`)} trimBefore={f(trim)} style={cobre} />
      </div>
      <Terminal x={40} y={860} w={1000} h={380} agora={t} linhas={CODIGO.slice(0, n).map((txt) => ({ t: 0, txt, cor: txt.trim().startsWith("//") ? "#8a8378" : undefined }))} />
    </Escuro>
  );
};

// ---------- "como você pode ter a VSL do teu produto assim… sem precisar nem gravar nada" (conteúdo da janela) ----------
export const Promessa: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.promessa;
  const itens = [
    { q: apos("voz", 29) - 0.15, txt: "a tua voz", icone: "〰" },
    { q: apos("rosto", 29) - 0.15, txt: "o teu rosto", icone: "◉" },
    { q: apos("profissional") - 0.25, txt: "VSL profissional", icone: "▶" },
  ];
  const nada = apos("gravar", 30);
  return (
    <Creme t={t}>
      <div style={abs(0, 130, { width: 1080, textAlign: "center", ...serifa(96), opacity: entra(t, ini) })}>
        a VSL do <span style={{ color: COR.laranja }}>teu</span> produto
      </div>
      {itens.map((it, i) => {
        const vis = t >= it.q;
        return (
          <Cartao key={i} x={110} y={290 + i * 170} w={860} h={150} e={vis ? entra(t, it.q) : 0.35} estilo={{ opacity: vis ? 1 : 0.35 }}>
            <div style={{ display: "flex", alignItems: "center", height: "100%", padding: "0 30px", gap: 28 }}>
              <div style={{ width: 90, height: 90, borderRadius: 24, background: i === 2 ? COR.laranja : COR.creme, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 46, color: i === 2 ? "#fff" : COR.laranja }}>{vis ? it.icone : ""}</div>
              <div style={titulo(58, { opacity: vis ? 1 : 0 })}>{it.txt}</div>
            </div>
          </Cartao>
        );
      })}
      <Mao t={t} ini={nada - 0.1} x={600} y={770} tam={66} giro={-5}>
        sem gravar nada
      </Mao>
    </Creme>
  );
};
// ---------- "uma máquina pronta orquestrada pelo Claude, no teu computador" ----------
export const Maquina: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.maquina;
  const passos = [
    { t: ini + 0.2, txt: "> /vsl roteiro.txt", cor: COR.laranjaClaro },
    { t: ini + 0.8, txt: "✓ voz clonada gerada" },
    { t: ini + 1.5, txt: "✓ avatar animado (11 trechos)" },
    { t: ini + 2.2, txt: "✓ cenas montadas, legenda e som" },
    { t: ini + 2.9, txt: "✓ render pronto: vsl_final.mp4", cor: "#9fdc8f" },
  ];
  return (
    <Escuro>
      <div style={abs(0, 260, { width: 1080, textAlign: "center", ...serifa(110, COR.escuroTexto), opacity: entra(t, ini) })}>
        Máquina de VSL
      </div>
      <Terminal x={60} y={460} w={960} h={520} e={entra(t, ini + 0.1)} titulo="Claude Code · no teu computador" linhas={passos} agora={t} />
    </Escuro>
  );
};

// ---------- B-roll gerado (tela cheia, sozinho) ----------
export const Broll: React.FC<{ t: number; src: string; de: number; ate: number }> = ({ t, src, de, ate }) => (
  <AbsoluteFill style={{ background: COR.escuro, transform: `scale(${1.02 + 0.06 * lerp(t, [de, ate], [0, 1])})` }}>
    <OffthreadVideo muted src={staticFile(src)} style={cobre} />
  </AbsoluteFill>
);

// ---------- "Eu sei, parece bom demais… segura essa dúvida" (ele grande) ----------
export const BomDemais: React.FC<{ t: number }> = ({ t }) => {
  const perto = t >= apos("segura");
  return <AvatarAmbiente dir={DM} id="a4" escala={perto ? 1.12 : 1 + 0.03 * lerp(t, [S.bomDemais[0], apos("segura")], [0, 1])} />;
};

// ---------- "eu sou o Lucas, construo sistemas com IA" (conteúdo da janela: o perfil de verdade) ----------
export const Lucas: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.lucas;
  const bio = apos("sistemas") - 0.2;
  return (
    <Creme t={t}>
      <Celular x={120} y={120} w={420} h={760} e={entra(t, ini)} giro={-4}>
        <Img src={staticFile(`${DM}/perfil-ig.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />
      </Celular>
      {t >= bio && (
        <Celular x={560} y={160} w={400} h={720} e={entra(t, bio)} giro={4}>
          <Img src={staticFile(`${DM}/link-na-bio.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />
        </Celular>
      )}
    </Creme>
  );
};

// ---------- "toda vez… chegava a hora da VSL, eu travava" / "sabia que ia me fazer vender mais" ----------
export const Trava: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.trava;
  const itens = [
    { q: ini + 0.3, txt: "produto", ok: true },
    { q: ini + 0.8, txt: "página de vendas", ok: true },
    { q: ini + 1.3, txt: "checkout", ok: true },
    { q: ini + 1.8, txt: "anúncios", ok: true },
    { q: apos("vsl", ini) - 0.2, txt: "VSL", ok: false },
  ];
  const travou = apos("travava");
  const s = tremor(t, travou, 12, 0.35);
  const pisca = t > travou && Math.floor(t * 3) % 2 === 0;
  return (
    <Creme t={t}>
      <Cartao x={170} y={130} w={740} h={700} e={entra(t, ini)} estilo={{ padding: "40px 50px" }}>
        <div style={{ ...serifa(64), marginBottom: 26 }}>Lançamento</div>
        {itens.map((it, i) =>
          t >= it.q ? (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 0", borderTop: `2px solid ${COR.linha}`, transform: !it.ok ? `translate(${s.x}px, ${s.y}px)` : undefined, opacity: lerp(t, [it.q, it.q + 0.15], [0, 1]) }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, border: `3px solid ${it.ok ? COR.tinta : COR.laranja}`, background: it.ok ? COR.tinta : pisca ? COR.laranja : "transparent", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTE.texto, fontWeight: 800, fontSize: 28 }}>{it.ok ? "✓" : ""}</div>
              <div style={titulo(46, { color: it.ok ? COR.cinza : COR.tinta })}>{it.txt}</div>
            </div>
          ) : null,
        )}
      </Cartao>
      <Mao t={t} ini={apos("mais", 72) - 0.1} x={560} y={790} tam={70} giro={-6}>
        vende mais
      </Mao>
      <Svg>
        <Seta t={t} ini={apos("mais", 72) + 0.2} x1={650} y1={780} x2={430} y2={760} />
      </Svg>
    </Creme>
  );
};

// ---------- "gravar, errar, abrir o CapCut cortar trecho por trecho por horas" ----------
export const Trampo: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.trampo;
  const item = (n: number, q: number, rotulo: string, filho: React.ReactNode) =>
    t < q ? null : (
      <Cartao key={n} x={110} y={250 + n * 270} w={860} h={230} e={entra(t, q)}>
        <div style={{ display: "flex", alignItems: "center", height: "100%", padding: "0 30px", gap: 34 }}>
          <div style={{ width: 210, height: 170, borderRadius: 24, overflow: "hidden", flex: "none", position: "relative", background: "#ddd" }}>{filho}</div>
          <div style={titulo(78)}>{rotulo}</div>
        </div>
      </Cartao>
    );
  const errar = apos("errar");
  const capcut = apos("capcut");
  const take = Math.min(9, 1 + Math.floor(Math.max(0, t - errar) * 6));
  return (
    <Creme t={t} desce={150}>
      {item(
        0,
        ini + 0.05,
        "gravar",
        <>
          <OffthreadVideo muted src={staticFile(`${DV}/takes/t0.mp4`)} style={{ ...cobre, objectPosition: "50% 25%" }} />
          <div style={abs(14, 12, { display: "flex", gap: 8, alignItems: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 22, color: "#fff" })}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: "#ff3b30", opacity: Math.floor(t * 3) % 2 ? 1 : 0.3 }} />
            REC
          </div>
        </>,
      )}
      {item(
        1,
        errar - 0.2,
        "errar",
        <>
          <Img src={staticFile(`${DV}/mini/t${take}.jpg`)} style={{ ...cobre, objectPosition: "50% 25%" }} />
          <div style={abs(12, 10, { background: COR.laranja, color: "#fff", fontFamily: FONTE.texto, fontWeight: 800, fontSize: 24, padding: "4px 12px", borderRadius: 10 })}>take {take}</div>
        </>,
      )}
      {item(
        2,
        capcut - 0.2,
        "CapCut",
        <div style={{ position: "absolute", inset: 0, background: COR.escuro, padding: "26px 10px" }}>
          {[0, 1, 2].map((r) => (
            <div key={r} style={{ display: "flex", gap: 4, marginBottom: 10, transform: `translateX(${-Math.max(0, t - capcut) * 60 * (r + 1)}px)` }}>
              {Array.from({ length: 14 }).map((_, i) => (
                <div key={i} style={{ width: 22 + ((i * 17 + r * 11) % 40), height: 30, borderRadius: 6, background: r === 2 ? "rgba(255,255,255,0.25)" : r ? COR.laranjaClaro : COR.laranja, flex: "none" }} />
              ))}
            </div>
          ))}
        </div>,
      )}
    </Creme>
  );
};

// ---------- "E enquanto isso o produto ficava lá, pronto, parado." ----------
export const Parado: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.parado;
  const gira = (t - ini) * 720;
  return (
    <Creme t={t} desce={200}>
      <Celular x={310} y={110} w={460} h={740} e={entra(t, ini)}>
        <PaginaVenda t={t} tocando={0} vazio />
      </Celular>
      <Svg>
        <circle cx={880} cy={260} r={90} fill="#fff" stroke={COR.tinta} strokeWidth={6} />
        <line x1={880} y1={260} x2={880 + Math.sin((gira * Math.PI) / 180) * 70} y2={260 - Math.cos((gira * Math.PI) / 180) * 70} stroke={COR.laranja} strokeWidth={8} strokeLinecap="round" />
        <line x1={880} y1={260} x2={880 + Math.sin((gira * Math.PI) / 2160) * 45} y2={260 - Math.cos((gira * Math.PI) / 2160) * 45} stroke={COR.tinta} strokeWidth={10} strokeLinecap="round" />
      </Svg>
      <Mao t={t} ini={apos("parado") - 0.15} x={70} y={620} tam={84} giro={-8} cor={COR.cinza}>
        parado...
      </Mao>
    </Creme>
  );
};

// ---------- "Então eu fui atrás da IA." ----------
export const Ia: React.FC<{ t: number }> = ({ t }) => (
  <Escuro>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...serifa(260, COR.escuroTexto), marginTop: -120, transform: `scale(${0.85 + 0.15 * pop(t, apos("ia", 88) - 0.1, 0.45)})` }}>
        IA<span style={{ color: COR.laranja }}>?</span>
      </div>
    </AbsoluteFill>
  </Escuro>
);

// ---------- "avatar de IA era isso aqui, ó: boca bugada, cara de boneco de cera" (os testes reais) ----------
const MODELOS = [
  { id: "fabric", nome: "Fabric" },
  { id: "kling", nome: "Kling" },
  { id: "omnihuman", nome: "OmniHuman" },
  { id: "sync3", nome: "sync-3" },
];
export const Bonecos: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.bonecos;
  const xis = apos("boneco") - 0.1;
  return (
    <Creme t={t}>
      {MODELOS.map((m, i) => {
        const q = ini + 0.1 + i * 0.25;
        if (t < q) return null;
        const x = 70 + (i % 2) * 480;
        const y = 150 + Math.floor(i / 2) * 560;
        const xi = xis + i * 0.08;
        return (
          <React.Fragment key={m.id}>
            <Cartao x={x} y={y} w={460} h={530} e={entra(t, q)} estilo={{ padding: 14 }}>
              <div style={{ width: "100%", height: 440, borderRadius: 28, overflow: "hidden", filter: `saturate(${1 - 0.7 * lerp(t, [xi, xi + 0.2], [0, 1])})` }}>
                <Sequence from={f(q - ini)} premountFor={20}>
                  <OffthreadVideo muted src={staticFile(`${DV}/bonecos/${m.id}.mp4`)} style={{ ...cobre, objectPosition: "50% 22%" }} />
                </Sequence>
              </div>
              <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 34, color: COR.tinta, padding: "12px 10px 0" }}>{m.nome}</div>
            </Cartao>
            <Svg>
              <Traco t={t} ini={xi} dur={0.16} largura={16} d={`M ${x + 90} ${y + 90} L ${x + 370} ${y + 400}`} />
              <Traco t={t} ini={xi + 0.12} dur={0.16} largura={16} d={`M ${x + 370} ${y + 90} L ${x + 90} ${y + 400}`} />
            </Svg>
          </React.Fragment>
        );
      })}
    </Creme>
  );
};

// ---------- "modelos novos… desse jeito que você tá vendo agora" (ele grande: o contraste) ----------
export const Novo: React.FC<{ t: number }> = ({ t }) => <AvatarAmbiente dir={DM} id="a6" escala={1.04 + 0.05 * lerp(t, [S.novo[0], S.novo[1]], [0, 1])} />;

// ---------- "modelos de voz que mantêm a tua voz igualzinha" (conteúdo da janela) ----------
const Onda: React.FC<{ t: number; y: number; cor: string; rotulo: string; q: number }> = ({ t, y, cor, rotulo, q }) => {
  const k = lerp(t, [q, q + 0.8], [0, 1]);
  return (
    <Cartao x={90} y={y} w={900} h={250} e={entra(t, q)} estilo={{ padding: "26px 34px" }}>
      <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 32, color: COR.cinza, marginBottom: 16 }}>{rotulo}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, height: 140 }}>
        {Array.from({ length: 60 }).map((_, i) => {
          const h = 16 + 110 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37));
          return <div key={i} style={{ width: 8, height: h, borderRadius: 4, background: i / 60 <= k ? cor : "#E3DFD8" }} />;
        })}
      </div>
    </Cartao>
  );
};
export const Vozes: React.FC<{ t: number }> = ({ t }) => (
  <Creme t={t}>
    <Onda t={t} y={190} cor={COR.tinta} rotulo="a voz gravada" q={S.vozes[0] + 0.1} />
    <Onda t={t} y={480} cor={COR.laranja} rotulo="a voz clonada" q={apos("igualzinha") - 0.6} />
    <Mao t={t} ini={apos("igualzinha")} x={620} y={760} tam={74} giro={-6}>
      igualzinha
    </Mao>
  </Creme>
);

// ---------- "e se eu juntar isso com essa nova onda de editar vídeo com IA?" (as peças se juntando) ----------
export const Juntar: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.onda;
  const junta = lerp(t, [apos("juntar") - 0.1, apos("juntar") + 0.5], [0, 1]);
  const edicao = apos("editar", 110) - 0.2;
  const pecas = [
    { q: ini + 0.1, rot: "avatar novo", el: <OffthreadVideo muted src={staticFile(`${DM}/a6.mp4`)} trimBefore={f(4)} style={cobre} /> },
    { q: ini + 0.4, rot: "voz clonada", el: <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, height: "100%", background: COR.creme }}>{Array.from({ length: 16 }).map((_, i) => <div key={i} style={{ width: 7, height: 20 + 90 * Math.abs(Math.sin(i * 0.9 + t * 4)), borderRadius: 4, background: COR.laranja }} />)}</div> },
    { q: edicao, rot: "edição com IA", el: <div style={{ height: "100%", background: COR.escuro, display: "flex", alignItems: "center", justifyContent: "center", ...serifa(120, COR.laranja) }}>✻</div> },
  ];
  return (
    <Creme t={t} desce={120}>
      {pecas.map((p, i) => {
        if (t < p.q) return null;
        const x0 = 50 + i * 340;
        const x = x0 + (390 - x0) * junta * 0.18 * (i - 1) * -1;
        return (
          <Cartao key={i} x={x} y={200 + (i === 1 ? 40 : 0)} w={300} h={470} e={entra(t, p.q)} giro={(i - 1) * 3 * (1 - junta)} estilo={{ padding: 10 }}>
            <div style={{ width: "100%", height: 370, borderRadius: 26, overflow: "hidden" }}>{p.el}</div>
            <div style={{ ...titulo(34), padding: "16px 8px 0" }}>{p.rot}</div>
          </Cartao>
        );
      })}
      {junta > 0.5 && (
        <div style={abs(0, 740, { width: 1080, display: "flex", justifyContent: "center", gap: 18, ...serifa(80, COR.laranja), opacity: lerp(t, [apos("juntar") + 0.3, apos("juntar") + 0.6], [0, 1]) })}>
          + &nbsp; + &nbsp; = ?
        </div>
      )}
    </Creme>
  );
};

// ---------- "vai ensinar? Mostra aí. Cadê?" (prints reais dos comentários do reel de 13/10) ----------
export const Comentarios: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.comentarios;
  const lista = [
    { q: ini + 0.3, src: "quais-skills" },
    { q: ini + 1.1, src: "onde-se-faz" },
    { q: ini + 1.9, src: "manda-ai" },
    { q: apos("ensinar") - 0.1, src: "vai-ensinar", forte: true },
    { q: apos("mostra") - 0.05, src: "mostra-pronta", forte: true },
    { q: apos("cadê") - 0.05, src: "cade", forte: true },
    { q: apos("resolvi") - 0.15, src: "resposta-lucas", eu: true },
  ];
  return (
    <Creme t={t}>
      <div style={abs(0, 110, { width: 1080, textAlign: "center", fontFamily: FONTE.texto, fontWeight: 700, fontSize: 32, color: COR.cinza, opacity: entra(t, ini) })}>comentários no meu reel</div>
      {lista.map((c, i) =>
        t < c.q ? null : (
          <div key={c.src} style={abs(c.eu ? 150 : 60 + (i % 2) * 40, 170 + i * 150, { width: c.eu ? 880 : 900, borderRadius: 26, overflow: "hidden", background: "#fff", padding: "6px 10px", boxShadow: c.forte || c.eu ? "0 16px 40px rgba(217,119,87,0.28)" : "0 10px 26px rgba(60,40,20,0.12)", border: c.forte ? `3px solid ${COR.laranja}` : c.eu ? `3px solid ${COR.tinta}` : "3px solid transparent", transform: `scale(${0.85 + 0.15 * pop(t, c.q, 0.4)}) rotate(${i % 2 ? 1 : -1}deg)` })}>
            <Img src={staticFile(`${DM}/comentarios/${c.src}.png`)} style={{ width: "100%", display: "block" }} />
          </div>
        ),
      )}
    </Creme>
  );
};
// ---------- "três coisas" · a tua voz · 98% (conteúdo da janela) ----------
const Vaga: React.FC<{ x: number; n: number; cheia: number; rotulo: string }> = ({ x, n, cheia, rotulo }) => (
  <div style={abs(x, 200, { width: 290, height: 380, borderRadius: 34, background: cheia > 0 ? "#fff" : "rgba(255,255,255,0.55)", border: `3px solid ${cheia > 0 ? COR.laranja : "rgba(28,28,27,0.12)"}`, boxShadow: cheia > 0 ? "0 24px 60px rgba(60,40,20,0.16)" : "0 10px 30px rgba(60,40,20,0.06)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${0.95 + 0.05 * cheia})` })}>
    <div style={{ ...serifa(130, cheia > 0 ? COR.laranja : "rgba(28,28,27,0.25)") }}>{n}</div>
    <div style={{ ...titulo(40), textAlign: "center", opacity: cheia, padding: "0 20px" }}>{rotulo || "?"}</div>
  </div>
);
export const Tres: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.tres;
  const v1 = entra(t, apos("voz", 130) - 0.15, 0.3);
  const pct = pop(t, apos("noventa") - 0.1, 0.45);
  const e = (k: number) => entra(t, ini + 0.1 + k * 0.15, 0.3);
  return (
    <Creme t={t}>
      <div style={{ opacity: e(0) }}><Vaga x={60} n={1} cheia={v1} rotulo="a tua voz" /></div>
      <div style={{ opacity: e(1) }}><Vaga x={395} n={2} cheia={0} rotulo="" /></div>
      <div style={{ opacity: e(2) }}><Vaga x={730} n={3} cheia={0} rotulo="" /></div>
      {pct > 0 && (
        <div style={abs(80, 620, { transform: `scale(${pct}) rotate(-4deg)`, transformOrigin: "0 50%" })}>
          <div style={{ display: "inline-block", background: COR.marca, padding: "0 30px 8px", borderRadius: 16, ...serifa(110) }}>98% igual</div>
        </div>
      )}
    </Creme>
  );
};
// ---------- "o teu rosto na medida certa" · um minuto · "te coloca só onde você ajuda a convencer" ----------
const JANELAS_AVATAR: [number, number][] = [
  [0, 8.7],
  [10.5, 22.1],
  [29.9, 41.8],
  [49.6, 72.3],
  [99.3, 110.6],
  [126, 139.3],
  [249.2, 267.2],
  [267.5, 281.6],
  [288.2, 299.1],
];
export const Rosto: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.rosto;
  const min = pop(t, apos("minuto", ini) - 0.1, 0.45);
  const linha = entra(t, apos("coloca") - 0.2, 0.4);
  return (
    <Creme t={t} desce={120}>
      <div style={abs(60, 120, { ...titulo(46, { color: COR.cinza }) })}>
        <span style={{ ...serifa(60, COR.laranja), marginRight: 16 }}>2</span>o teu rosto, na medida
      </div>
      <Cartao x={60} y={220} w={460} h={660} e={entra(t, ini)} estilo={{ padding: 14 }}>
        <div style={{ width: "100%", height: 560, borderRadius: 28, overflow: "hidden" }}>
          <OffthreadVideo muted src={staticFile(`${DV}/base-lado.mp4`)} style={cobre} />
        </div>
        <div style={{ padding: "14px 6px 0" }}>
          <Chip txt="gravação: 1 minuto" />
        </div>
      </Cartao>
      <Cartao x={560} y={220} w={460} h={660} e={entra(t, ini + 0.15)} estilo={{ padding: 14 }}>
        <div style={{ width: "100%", height: 560, borderRadius: 28, overflow: "hidden" }}>
          <OffthreadVideo muted src={staticFile(`${DM}/a7.mp4`)} style={cobre} />
        </div>
        <div style={{ padding: "14px 6px 0" }}>
          <Chip txt="animado por IA" laranja />
        </div>
      </Cartao>
      {min > 0 && (
        <div style={abs(380, 470, { transform: `scale(${min}) rotate(-4deg)` })}>
          <div style={{ background: COR.marca, padding: "0 30px 8px", borderRadius: 16, ...serifa(96) }}>1 minuto</div>
        </div>
      )}
      {linha > 0 && (
        <div style={abs(60, 900, { width: 960, opacity: linha })}>
          <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 28, color: COR.cinza, marginBottom: 12 }}>onde você aparece nesse vídeo</div>
          <div style={{ position: "relative", height: 40, borderRadius: 12, background: "#E3DFD8", overflow: "hidden" }}>
            {JANELAS_AVATAR.map(([a, b], i) => (
              <div key={i} style={{ position: "absolute", left: `${(a / 299.4) * 100 * linha}%`, width: `${((b - a) / 299.4) * 100}%`, top: 0, bottom: 0, background: COR.laranja, opacity: lerp(t, [apos("coloca") + i * 0.12, apos("coloca") + i * 0.12 + 0.2], [0, 1]) }} />
            ))}
          </div>
        </div>
      )}
    </Creme>
  );
};

// ---------- "a edição que vende" · gancho, história, prova, oferta · "ele escreve junto com você" ----------
// em vez do Studio de novo (repetido), as cenas reais desta própria VSL correndo numa faixa
export const Edicao: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.edicao;
  const ordem = ["gancho", "história", "prova", "oferta"];
  const recursos = [
    { w: "motion", q: apos("motion") - 0.1 },
    { w: "imagem", q: apos("imagem") - 0.1 },
    { w: "legenda", q: apos("legenda") - 0.1 },
    { w: "som", q: apos("som", 160) - 0.1 },
  ];
  const roteiro = apos("roteiro", 168) - 0.2;
  const linhas = [
    { t: roteiro, txt: "> escreve o roteiro da VSL do meu curso", cor: COR.laranjaClaro },
    { t: roteiro + 0.8, txt: "Bora. Pra quem é o teu curso?" },
    { t: roteiro + 1.6, txt: "Gancho: \"Se você vende alguma coisa..." },
    { t: roteiro + 2.2, txt: "História: \"Toda vez que eu ia lançar..." },
  ];
  const corre = (t - ini) * 160;
  return (
    <Escuro>
      <div style={abs(60, 140, { ...titulo(46, { color: "rgba(245,241,234,0.6)" }) })}>
        <span style={{ ...serifa(60, COR.laranja), marginRight: 16 }}>3</span>a edição que vende
      </div>
      {t < roteiro && (
        <div style={abs(0, 250, { display: "flex", gap: 16, transform: `translateX(${40 - corre}px)`, opacity: entra(t, ini) })}>
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} style={{ width: 230, height: 409, flex: "none", borderRadius: 22, overflow: "hidden", border: "2px solid rgba(255,255,255,0.12)" }}>
              <Img src={staticFile(`${DM}/cenas/c${(i % 15) + 1}.jpg`)} style={cobre} />
            </div>
          ))}
        </div>
      )}
      {t < roteiro && (
        <div style={abs(40, 720, { width: 1000, display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" })}>
          {t < apos("gancho", 163) - 0.15
            ? recursos.map((r) => (t < r.q ? null : <div key={r.w} style={{ transform: `scale(${0.8 + 0.2 * pop(t, r.q, 0.4)})` }}><Chip txt={r.w} tam={38} /></div>))
            : ordem.map((o, i) => {
                const q = apos(o, 163) - 0.15;
                return t < q ? null : (
                  <div key={o} style={{ transform: `scale(${0.8 + 0.2 * pop(t, q, 0.4)})` }}>
                    <Chip txt={`${i + 1}. ${o}`} laranja={i === 3} tam={38} />
                  </div>
                );
              })}
        </div>
      )}
      {t >= roteiro && <Terminal x={60} y={300} w={960} h={600} e={entra(t, roteiro)} linhas={linhas} agora={t} />}
    </Escuro>
  );
};
// ---------- "um monte de teste, algum dinheiro em API e vários resultados medíocres" (as versões reais que não ficaram boas) ----------
export const Medio: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.medio;
  const fotos = [
    { q: ini + 0.2, src: `${DM}/velha-v1.jpg`, x: 70, y: 200, g: -6 },
    { q: apos("api") - 0.2, src: `${DM}/velha-parede.jpg`, x: 390, y: 160, g: 3 },
    { q: apos("medíocres") - 0.3, src: `${DV}/mini/boneco.jpg`, x: 700, y: 230, g: 7 },
  ];
  return (
    <Creme t={t} desce={220}>
      {fotos.map((p, i) =>
        t < p.q ? null : (
          <Cartao key={i} x={p.x} y={p.y} w={310} h={560} e={entra(t, p.q)} giro={p.g} estilo={{ padding: 10, borderRadius: 26 }}>
            <Img src={staticFile(p.src)} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 18, filter: "saturate(0.7)" }} />
          </Cartao>
        ),
      )}
      <Mao t={t} ini={apos("medíocres") - 0.1} x={260} y={820} tam={96} giro={-5}>
        medíocre, medíocre...
      </Mao>
    </Creme>
  );
};

// ---------- "que eu chamei de Máquina de VSL" ----------
export const Nome: React.FC<{ t: number }> = ({ t }) => {
  const q = apos("máquina", 180) - 0.15;
  const k = pop(t, q, 0.5);
  return (
    <Creme t={t}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ marginTop: -260, textAlign: "center", opacity: Math.min(1, k * 2), transform: `scale(${0.85 + 0.15 * k})` }}>
          <div style={serifa(150)}>Máquina</div>
          <div style={titulo(150, { marginTop: 10 })}>
            de VSL<span style={{ color: COR.laranja }}>.</span>
          </div>
        </div>
      </AbsoluteFill>
    </Creme>
  );
};

// ---------- o que você recebe: a máquina · a instalação em português, estilo e tom · as aulas ----------
const PASTA = ["maquina-de-vsl/", "  .claude/skills/vsl", "  scripts/voz · avatar · broll · recorte", "  editor/ (as cenas desta VSL)", "  aprendizados.md", "  LEIA-ME.md"];
export const Recebe: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.recebe;
  const inst = apos("quando", 194) - 0.2;
  const aulas = apos("aulas") - 0.2;
  const conversa = [
    { t: inst + 0.2, txt: "> /comecar", cor: COR.laranjaClaro },
    { t: inst + 0.9, txt: "Oi! Eu instalo tudo pra você." },
    { t: inst + 1.8, txt: "Qual é o teu produto? E o teu público?" },
    { t: apos("estilo") - 0.2, txt: "Me manda 3 referências do teu estilo." },
    { t: apos("tom") - 0.1, txt: "Teu tom de voz: direto, informal. ✓", cor: "#9fdc8f" },
  ];
  const AULAS = ["Instalação", "Tua voz e teu rosto", "Tua primeira VSL", "Versões e ajustes"];
  return (
    <Creme t={t} desce={200}>
      {t < inst && (
        <Cartao x={110} y={200} w={860} h={640} e={entra(t, ini)} estilo={{ padding: "44px 50px", background: "#fff" }}>
          <div style={{ ...serifa(60), marginBottom: 26 }}>a mesma máquina deste vídeo</div>
          {PASTA.map((l, i) => (
            <div key={i} style={{ fontFamily: FONTE.mono, fontSize: 34, lineHeight: 1.7, color: i === 0 ? COR.laranja : COR.tinta, whiteSpace: "pre", opacity: lerp(t, [ini + 0.2 + i * 0.25, ini + 0.35 + i * 0.25], [0, 1]) }}>
              {l}
            </div>
          ))}
        </Cartao>
      )}
      {t >= inst && t < aulas && <Terminal x={60} y={200} w={960} h={640} e={entra(t, inst)} titulo="Claude Code · instalação" linhas={conversa} agora={t} />}
      {t >= aulas &&
        AULAS.map((a, i) => {
          const q = aulas + i * 0.35;
          return t < q ? null : (
            <Cartao key={a} x={110 + (i % 2) * 440} y={180 + Math.floor(i / 2) * 330} w={420} h={300} e={entra(t, q)} estilo={{ padding: "30px 34px" }}>
              <div style={{ ...serifa(80, COR.laranja), marginBottom: 14 }}>{i + 1}</div>
              <div style={titulo(46)}>{a}</div>
            </Cartao>
          );
        })}
    </Creme>
  );
};

// ---------- "um editor bom cobra de mil e quinhentos a quatro mil reais… paga de novo" ----------
const Recibo: React.FC<{ x: number; y: number; giro: number; e: number; linha: string; valor: string }> = ({ x, y, giro, e, linha, valor }) => (
  <Cartao x={x} y={y} w={600} h={250} e={e} giro={giro} estilo={{ padding: "34px 40px", borderRadius: 18 }}>
    <div style={{ fontFamily: FONTE.mono, fontSize: 30, color: COR.cinza, marginBottom: 14 }}>{linha}</div>
    <div style={titulo(64)}>{valor}</div>
  </Cartao>
);
export const Ancora: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.ancora;
  const r = [
    { q: ini + 0.2, l: "editor · 1 VSL", v: "R$ 1.500 a 4.000" },
    { q: apos("começo") - 0.2, l: "outro começo", v: "+ uma rodada" },
    { q: apos("roteiro", 217) - 0.2, l: "mudar o roteiro", v: "+ outra rodada" },
    { q: apos("paga") - 0.2, l: "grava de novo", v: "paga de novo" },
  ];
  return (
    <Creme t={t} desce={170}>
      {r.map((x, i) => (t < x.q ? null : <Recibo key={i} x={160 + (i % 2) * 120} y={160 + i * 170} giro={i % 2 ? 4 : -4} e={entra(t, x.q)} linha={x.l} valor={x.v} />))}
    </Creme>
  );
};

// ---------- "faz quantas você quiser… doze vezes de quinze reais, ou cento e quarenta e sete à vista" ----------
export const Preco: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.preco;
  const doze = apos("doze") - 0.15;
  const vista = apos("cento", 229) - 0.15;
  const muitas = Math.min(12, Math.floor(Math.max(0, t - ini) * 6));
  return (
    <Creme t={t} desce={120}>
      {t < doze &&
        Array.from({ length: muitas }).map((_, i) => (
          <Cartao key={i} x={70 + (i % 4) * 240} y={160 + Math.floor(i / 4) * 290} w={220} h={270} e={entra(t, ini + i / 6, 0.25)} estilo={{ padding: 10, borderRadius: 22 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 14, background: COR.escuro, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Play tam={70} />
            </div>
          </Cartao>
        ))}
      {t >= doze && (
        <AbsoluteFill style={{ alignItems: "center" }}>
          <div style={{ marginTop: 300, textAlign: "center", transform: `scale(${0.85 + 0.15 * pop(t, doze, 0.5)})` }}>
            <div style={{ ...titulo(60, { color: COR.cinza }), marginBottom: 40 }}>12x de</div>
            <div style={{ ...serifa(300) }}>
              R$ 15<span style={{ color: COR.laranja }}>.</span>
            </div>
          </div>
          {t >= vista && (
            <div style={{ marginTop: 20, opacity: entra(t, vista, 0.3) }}>
              <div style={{ background: COR.marca, padding: "6px 30px 10px", borderRadius: 16, ...titulo(64) }}>ou R$ 147 à vista</div>
            </div>
          )}
        </AbsoluteFill>
      )}
    </Creme>
  );
};

// ---------- "se a tua VSL fizer uma única venda a mais… a máquina já se pagou" ----------
export const Paga: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.paga;
  const ok = apos("pagou") - 0.1;
  return (
    <Creme t={t} desce={160}>
      <Cartao x={110} y={260} w={860} h={560} e={entra(t, ini)} estilo={{ padding: "50px 60px" }}>
        <div style={titulo(56)}>1 venda a mais</div>
        <div style={{ ...titulo(36, { color: COR.cinza }), marginTop: 6 }}>do teu produto</div>
        <div style={{ ...serifa(110, COR.laranja), margin: "30px 0" }}>≥ R$ 147</div>
        {t >= ok && <div style={{ ...titulo(56), transform: `scale(${0.8 + 0.2 * pop(t, ok, 0.4)})`, transformOrigin: "0 50%" }}>✓ já se pagou</div>}
      </Cartao>
    </Creme>
  );
};

// ---------- "sete dias de garantia. Entra, instala, faz a tua VSL. Se não fizer sentido… dinheiro de volta" ----------
export const Garantia: React.FC<{ t: number }> = ({ t }) => {
  const q = apos("sete") - 0.2;
  const k = pop(t, q, 0.5);
  const passos = [
    { w: "entra", txt: "entra" },
    { w: "instala", txt: "instala" },
    { w: "faz", txt: "faz a tua VSL" },
    { w: "volta", txt: "não curtiu? dinheiro de volta", forte: true },
  ];
  return (
    <Creme t={t} desce={60}>
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ marginTop: 120, width: 460, height: 460, borderRadius: 230, border: `10px solid ${COR.tinta}`, background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${0.7 + 0.3 * k}) rotate(${-10 + 6 * k}deg)`, opacity: Math.min(1, k * 2), boxShadow: "0 30px 80px rgba(60,40,20,0.2)" }}>
          <div style={serifa(190)}>7</div>
          <div style={titulo(46, { marginTop: -10 })}>dias de garantia</div>
        </div>
      </AbsoluteFill>
      <div style={abs(60, 660, { width: 960, display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" })}>
        {passos.map((p) => {
          const qq = apos(p.w, 243) - 0.1;
          return t < qq ? null : (
            <div key={p.w} style={{ transform: `scale(${0.8 + 0.2 * pop(t, qq, 0.4)})` }}>
              <Chip txt={p.txt} laranja={p.forte} tam={40} />
            </div>
          );
        })}
      </div>
    </Creme>
  );
};
// ---------- "três caminhos" (conteúdo da janela: ele pequeno embaixo, os caminhos em cima) ----------
export const Caminhos: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.caminhos;
  const c = [
    { q: apos("fechar", 250) - 0.15, txt: "fechar o vídeo", sub: "e continuar com página de texto" },
    { q: apos("sozinho", 250) - 0.3, txt: "montar sozinho", sub: "ferramenta por ferramenta" },
    { q: apos("pronta", 255) - 0.3, txt: "a máquina pronta", sub: "agora, sem risco", forte: true },
  ];
  return (
    <Creme t={t}>
      <div style={abs(0, 130, { width: 1080, textAlign: "center", ...serifa(90), opacity: entra(t, ini) })}>três caminhos</div>
      {c.map((x, i) => {
        const vis = t >= x.q;
        const apaga = !x.forte && t > c[2].q;
        return (
          <Cartao key={i} x={110} y={280 + i * 175} w={860} h={150} e={vis ? entra(t, x.q) : 0.3} estilo={{ opacity: vis ? (apaga ? 0.45 : 1) : 0.3, background: x.forte && vis ? COR.laranja : "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", height: "100%", padding: "0 34px", gap: 26 }}>
              <div style={{ ...serifa(80, x.forte && vis ? "#fff" : COR.laranja) }}>{i + 1}</div>
              <div style={{ opacity: vis ? 1 : 0 }}>
                <div style={titulo(50, { color: x.forte ? "#fff" : COR.tinta })}>{x.txt}</div>
                <div style={{ fontFamily: FONTE.texto, fontWeight: 500, fontSize: 28, color: x.forte ? "rgba(255,255,255,0.85)" : COR.cinza }}>{x.sub}</div>
              </div>
            </div>
          </Cartao>
        );
      })}
    </Creme>
  );
};
// ---------- o botão (conteúdo da janela, e no fecho) ----------
const Botao: React.FC<{ t: number; q: number; y: number }> = ({ t, q, y }) => {
  const k = pop(t, q, 0.45);
  const pulsa = 1 + 0.03 * Math.sin((t - q) * 6);
  return t < q ? null : (
    <div style={abs(110, y, { width: 860, transform: `scale(${(0.85 + 0.15 * k) * pulsa})` })}>
      <div style={{ height: 150, borderRadius: 75, background: COR.laranja, boxShadow: "0 24px 60px rgba(217,119,87,0.45)", display: "flex", alignItems: "center", justifyContent: "center", ...titulo(56, { color: "#fff" }) }}>Quero a Máquina de VSL</div>
    </div>
  );
};
export const BotaoCena: React.FC<{ t: number }> = ({ t }) => (
  <Creme t={t}>
    <Botao t={t} q={S.botao[0] + 0.1} y={360} />
    <Svg>
      <Traco t={t} ini={apos("embaixo") - 0.1} largura={14} d="M 540 560 L 540 760" />
      <Traco t={t} ini={apos("embaixo") + 0.15} largura={14} d="M 490 710 L 540 765 L 590 710" />
    </Svg>
  </Creme>
);

// ---------- dúvidas: "nunca mexi no Claude Code" (conteúdo da janela) e "funciona pro meu produto?" ----------
export const Duvidas: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.duvidas;
  const conversa = [
    { t: apos("precisa", 271) - 0.1, txt: "> oi, nunca usei isso aqui", cor: COR.laranjaClaro },
    { t: apos("pronto", 272) - 0.1, txt: "Tranquilo, eu faço tudo. É só conversar." },
    { t: apos("instala", 272) - 0.1, txt: "✓ instalado no teu computador", cor: "#9fdc8f" },
  ];
  return (
    <Creme t={t}>
      <Cartao x={110} y={130} w={860} h={150} e={entra(t, ini)} estilo={{ padding: "0 40px", display: "flex", alignItems: "center" }}>
        <div style={serifa(60)}>"nunca mexi no Claude Code"</div>
      </Cartao>
      <Terminal x={60} y={320} w={960} h={430} e={entra(t, apos("precisa", 271) - 0.3)} titulo="Claude Code · em português" linhas={conversa} agora={t} />
    </Creme>
  );
};
export const Nicho: React.FC<{ t: number }> = ({ t }) => {
  const [ini] = S.nicho;
  const tipos = ["curso", "mentoria", "serviço", "produto físico"];
  return (
    <Creme t={t} desce={260}>
      <div style={abs(0, 220, { width: 1080, textAlign: "center", ...serifa(80), opacity: entra(t, ini) })}>funciona pro meu produto?</div>
      <div style={abs(90, 420, { width: 900, display: "flex", flexWrap: "wrap", gap: 22, justifyContent: "center" })}>
        {tipos.map((x) => {
          const q = apos(x.split(" ")[0], 284) - 0.1;
          return t < q ? null : (
            <div key={x} style={{ transform: `scale(${0.8 + 0.2 * pop(t, q, 0.4)})` }}>
              <div style={{ background: "#fff", borderRadius: 22, padding: "22px 36px", boxShadow: "0 14px 34px rgba(60,40,20,0.14)", ...titulo(56) }}>
                <span style={{ color: COR.laranja }}>✓</span> {x}
              </div>
            </div>
          );
        })}
      </div>
    </Creme>
  );
};

// ---------- fecho: ele grande e o botão ----------
export const Fim: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <AvatarAmbiente dir={DM} id="a10" escala={1.05 + 0.06 * lerp(t, [S.fim[0], DURACAO], [0, 1])} />
    <Botao t={t} q={apos("clica", 294) - 0.15} y={200} />
  </AbsoluteFill>
);
