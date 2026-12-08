import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { useFormato } from "./formato";
import { useMarca } from "./marca";
import { FPS, lerp } from "./tempo";

// Peças que já serviram numa VSL de verdade. Caixa de ferramentas opcional: use uma peça quando ela for
// exatamente o que a cena pede; quando não for, desenhe a cena do zero e, se ficar boa, guarde aqui como mais uma opção.
// Cores e fontes vêm da marca da VSL (useMarca); tamanhos e posições se ajustam ao formato (useFormato).

export const f = (s: number) => Math.round(s * FPS);
export const cobre: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };

// entrada com desaceleração forte (0→1)
export const entra = (t: number, ini: number, dur = 0.35) => lerp(t, [ini, ini + dur], [0, 1]);

// ---------- fundo claro da marca, com as manchas de luz dela se tiver ----------
// `desce` empurra só o conteúdo (não o fundo): centraliza numa cena sem janela o que foi desenhado pro topo
export const Fundo: React.FC<{ children?: React.ReactNode; t?: number; desce?: number }> = ({ children, t = 0, desce = 0 }) => {
  const { cores } = useMarca();
  const d = Math.sin(t * 0.4) * 3;
  const pos = [`${22 + d}% 18%`, `85% ${40 - d}%`, "30% 80%"];
  return (
    <AbsoluteFill style={{ background: cores.fundo, overflow: "hidden" }}>
      {!!cores.brilhos?.length && (
        <AbsoluteFill style={{ background: cores.brilhos.map((c, i) => `radial-gradient(closest-side at ${pos[i % 3]}, ${c}, transparent)`).join(",") }} />
      )}
      {desce ? <AbsoluteFill style={{ transform: `translateY(${desce}px)` }}>{children}</AbsoluteFill> : children}
    </AbsoluteFill>
  );
};

// fundo escuro com um brilho da cor de destaque (viradas, preço)
export const Escuro: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { cores } = useMarca();
  return (
    <AbsoluteFill style={{ background: cores.escuro, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(closest-side at 50% 35%, ${cores.destaque}38, transparent)` }} />
      {children}
    </AbsoluteFill>
  );
};

// ---------- cartão ----------
export const Cartao: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; e?: number; giro?: number; estilo?: React.CSSProperties }> = ({ x, y, w, h, children, e = 1, giro = 0, estilo }) => {
  const { cores } = useMarca();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        background: cores.cartao,
        borderRadius: 40,
        boxShadow: "0 24px 60px rgba(0,0,0,0.14), 0 2px 6px rgba(0,0,0,0.06)",
        overflow: "hidden",
        opacity: Math.min(1, e * 1.6),
        transform: `translateY(${(1 - e) * 60}px) scale(${0.94 + 0.06 * e}) rotate(${giro}deg)`,
        ...estilo,
      }}
    >
      {children}
    </div>
  );
};

// ---------- celular (moldura simples, tela por dentro) ----------
export const Celular: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; e?: number; giro?: number; escala?: number }> = ({ x, y, w, h, children, e = 1, giro = 0, escala = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: w * 0.09,
      background: "#111",
      padding: w * 0.018,
      boxShadow: "0 40px 90px rgba(0,0,0,0.28)",
      opacity: Math.min(1, e * 1.6),
      transform: `translateY(${(1 - e) * 80}px) scale(${(0.92 + 0.08 * e) * escala}) rotate(${giro}deg)`,
    }}
  >
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.072, overflow: "hidden", background: "#fff", position: "relative" }}>{children}</div>
  </div>
);

// ---------- anotação à mão que se escreve (fonte `mao` da marca; sem ela, usa a de texto) ----------
export const Mao: React.FC<{ t: number; ini: number; x: number; y: number; tam?: number; cor?: string; giro?: number; children: string }> = ({ t, ini, x, y, tam = 80, cor, giro = -4, children }) => {
  const { cores, fontes } = useMarca();
  const k = lerp(t, [ini, ini + 0.35], [0, 1]);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: fontes.mao ?? fontes.texto, fontWeight: 700, fontSize: tam, color: cor ?? cores.destaque, transform: `rotate(${giro}deg)`, clipPath: `inset(-20% ${100 - k * 100}% -20% -5%)`, whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};

// ---------- traço que se desenha (seta, X, sublinhado, círculo): vai dentro de um <svg> ----------
export const Traco: React.FC<{ t: number; ini: number; d: string; dur?: number; cor?: string; largura?: number }> = ({ t, ini, d, dur = 0.3, cor, largura = 10 }) => {
  const { cores } = useMarca();
  const k = lerp(t, [ini, ini + dur], [0, 1]);
  if (k <= 0) return null;
  return <path d={d} fill="none" stroke={cor ?? cores.destaque} strokeWidth={largura} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />;
};

// svg do tamanho do quadro, pra desenhar Traco e Seta por cima de tudo
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { w, h } = useFormato();
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      {children}
    </svg>
  );
};

export const Seta: React.FC<{ t: number; ini: number; x1: number; y1: number; x2: number; y2: number; cor?: string }> = ({ t, ini, x1, y1, x2, y2, cor }) => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const a = (d: number) => `${x2 - 34 * Math.cos(ang + d)} ${y2 - 34 * Math.sin(ang + d)}`;
  return (
    <>
      <Traco t={t} ini={ini} cor={cor} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + 40} ${(y1 + y2) / 2 - 40}, ${x2} ${y2}`} />
      <Traco t={t} ini={ini + 0.25} cor={cor} d={`M ${a(0.5)} L ${x2} ${y2} L ${a(-0.5)}`} />
    </>
  );
};

// ---------- B-roll em tela cheia, com um empurrão lento ----------
// B-roll aparece sozinho e em tela cheia: dentro da janela o painel cobre a ação.
export const Broll: React.FC<{ t: number; src: string; de: number; ate: number; desde?: number }> = ({ t, src, de, ate, desde = 0 }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ transform: `scale(${1.02 + 0.06 * lerp(t, [de, ate], [0, 1])})` }}>
      <OffthreadVideo muted src={staticFile(src)} trimBefore={f(desde)} style={cobre} />
    </AbsoluteFill>
  </AbsoluteFill>
);

// ---------- avatar recortado sobre o ambiente, grande (onde é a pessoa que convence) ----------
// src = .webm transparente do avatar (public/vsl/<nome>/<id>.webm) · ambiente = imagem de fundo (sem ela, o escuro da marca)
// desde = quantos segundos do clipe pular (quando a cena começa depois do início da janela do avatar)
export const AvatarAmbiente: React.FC<{ src: string; ambiente?: string; escala?: number; desde?: number; origem?: string }> = ({ src, ambiente, escala = 1, desde = 0, origem = "50% 38%" }) => {
  const { cores } = useMarca();
  const { vertical, w, h } = useFormato();
  return (
    <AbsoluteFill style={{ background: cores.escuro }}>
      {ambiente && (
        <AbsoluteFill style={{ transform: `scale(${1.04 + (escala - 1) * 0.35})`, transformOrigin: origem }}>
          <Img src={staticFile(ambiente)} style={cobre} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ transform: `scale(${escala})`, transformOrigin: origem, filter: "drop-shadow(0 22px 36px rgba(0,0,0,0.35))" }}>
        {/* no 16:9 o avatar (gravado em pé) fica centralizado: cabeça a ~12% do topo, quadro cortando na cintura */}
        <div style={vertical ? { position: "absolute", inset: 0 } : { position: "absolute", top: -h * 0.335, height: h * 1.57, width: h * 0.883, left: (w - h * 0.883) / 2 }}>
          <OffthreadVideo transparent muted src={staticFile(src)} trimBefore={f(desde)} style={cobre} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- janela com quebra: conteúdo grande, a pessoa num painel arredondado com o ambiente, ----------
// ---------- e a cabeça passando por cima da borda do painel ----------
// 9:16: painel embaixo, conteúdo em cima. 16:9: painel à direita, conteúdo à esquerda.
// Use `janela(w, h)` pra saber onde desenhar o conteúdo e onde pôr a legenda enquanto a janela está na tela.
export const janela = (w: number, h: number) => {
  const vertical = h > w;
  const painel = vertical ? { x: 60, y: 1180, w: w - 120, raio: 56 } : { x: w - 60 - 640, y: 400, w: 640, raio: 48 };
  const vw = painel.w * 0.9; // largura do vídeo do avatar dentro do painel
  const vh = (vw * 16) / 9;
  return {
    painel,
    video: { x: painel.x + (painel.w - vw) / 2, y: painel.y - 0.384 * vh, w: vw, h: vh },
    recorteTopo: painel.y - 0.215 * vh, // até onde a cabeça pode subir acima do painel
    // área livre pro conteúdo e lugar da legenda (acima da cabeça no 9:16; embaixo do conteúdo no 16:9)
    conteudo: vertical ? { x: 0, y: 0, w, h: painel.y - 0.215 * vh - 40 } : { x: 0, y: 0, w: painel.x - 40, h: h - 230 },
    legenda: vertical ? { y: painel.y - 310, lados: [90, 90] as [number, number] } : { y: h - 190, lados: [90, w - painel.x + 40] as [number, number] },
  };
};

export const Janela: React.FC<{ src: string; ambiente?: string; desde?: number; e?: number; children: React.ReactNode }> = ({ src, ambiente, desde = 0, e = 1, children }) => {
  const { cores } = useMarca();
  const { w, h, vertical } = useFormato();
  const { painel, video, recorteTopo } = janela(w, h);
  // e = quanto a janela está na tela (0–1): ela entra e sai deslizando, nunca some de repente
  const desloca = vertical ? `translateY(${(1 - e) * (h - painel.y + 120)}px)` : `translateX(${(1 - e) * (w - painel.x + 120)}px)`;
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{ transform: desloca }}>
        <div style={{ position: "absolute", left: painel.x, width: painel.w, top: painel.y, bottom: -painel.raio, borderRadius: painel.raio, overflow: "hidden", background: cores.escuro, boxShadow: "0 -12px 50px rgba(0,0,0,0.2)" }}>
          {ambiente && <Img src={staticFile(ambiente)} style={{ ...cobre, transform: "scale(1.2)", transformOrigin: "50% 30%" }} />}
        </div>
        <AbsoluteFill style={{ clipPath: `inset(${recorteTopo}px ${w - painel.x - painel.w}px 0px ${painel.x}px)`, filter: "drop-shadow(0 14px 26px rgba(0,0,0,0.35))" }}>
          <div style={{ position: "absolute", left: video.x, top: video.y, width: video.w, height: video.h }}>
            <OffthreadVideo transparent muted src={staticFile(src)} trimBefore={f(desde)} style={cobre} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
