import React, { useMemo } from "react";
import { useFormato } from "./formato";
import { useMarca } from "./marca";
import { pop } from "./tempo";

export type Palavra = { w: string; s: number; e: number };

const limpa = (w: string) => w.toLowerCase().replace(/[.,!?…:;"]+/g, "");

// Tempo das palavras da fala (palavras.json): em("palavra", n) = início da n-ésima vez que ela aparece;
// apos("palavra", segundo) = início da primeira vez depois daquele segundo. Erra alto se a palavra não existe,
// pra cena não ficar sincronizada com uma palavra que saiu do roteiro.
export const criarFala = (fala: Palavra[]) => ({
  em: (palavra: string, n = 1) => {
    const p = fala.filter((x) => limpa(x.w) === palavra)[n - 1];
    if (!p) throw new Error(`palavra "${palavra}" (${n}ª) não está na fala`);
    return p.s;
  },
  apos: (palavra: string, depois = 0) => {
    const p = fala.find((x) => x.s >= depois && limpa(x.w) === palavra);
    if (!p) throw new Error(`"${palavra}" não aparece depois de ${depois}s`);
    return p.s;
  },
});

// Agrupa palavras em páginas curtas: quebra em pontuação, pausa e limite de tamanho.
export const paginar = (palavras: Palavra[], emendas: number[] = [], maxChars = 18, maxPalavras = 3) => {
  const out: { ini: number; fim: number; ps: Palavra[] }[] = [];
  let atual: Palavra[] = [];
  palavras.forEach((p, i) => {
    atual.push(p);
    const prox = palavras[i + 1];
    const texto = (l: Palavra[]) => l.map((a) => a.w).join(" ");
    const quebra =
      atual.length >= maxPalavras ||
      /[.,!?…]$/.test(p.w) ||
      !prox ||
      prox.s - p.e > 0.35 ||
      texto(atual).length > maxChars - 2 ||
      texto([...atual, prox]).length > maxChars ||
      emendas.some((c) => p.s < c && prox.s >= c - 0.1);
    if (quebra) {
      out.push({ ini: atual[0].s, fim: p.e, ps: atual });
      atual = [];
    }
  });
  return out.map((pg, i) => ({ ...pg, fim: out[i + 1] ? Math.min(out[i + 1].ini, pg.fim + 0.6) : pg.fim + 0.5 }));
};

// Legenda palavra a palavra, no estilo da marca. A palavra falada fica na cor de destaque.
// `y` = topo da legenda; sem ele, fica na altura padrão do formato (no 9:16 acima da zona dos botões do Reels).
// Margens iguais dos dois lados: legenda centralizada de verdade.
export const Legenda: React.FC<{
  t: number;
  fala: Palavra[];
  y?: number;
  ocultar?: [number, number][]; // trechos sem legenda (tela cheia de texto, preço)
  opacidade?: number; // pra trocar de lugar com fade (nunca deslizando por cima do rosto)
  tamanho?: number;
  lados?: [number, number]; // margem esquerda e direita (no 16:9 com janela, a legenda fica só na área do conteúdo)
}> = ({ t, fala, y, ocultar = [], opacidade = 1, tamanho, lados }) => {
  const { cores, fontes, legenda } = useMarca();
  const { h, vertical, seguro } = useFormato();
  const tam = tamanho ?? (vertical ? 62 : 54);
  const paginas = useMemo(() => paginar(fala, [], vertical ? 18 : 28, 3), [fala, vertical]);
  if (ocultar.some(([a, b]) => t >= a && t < b)) return null;
  const pg = paginas.find((p) => t >= p.ini - 0.07 && t < p.fim);
  if (!pg) return null;
  const topo = y ?? (vertical ? 1290 : h - seguro.base - tam * 1.6);
  const bloco = legenda.estilo === "bloco";
  const salto = pop(t, pg.ini - 0.07, 0.3);
  return (
    <div style={{ position: "absolute", left: lados?.[0] ?? seguro.lados, right: lados?.[1] ?? seguro.lados, top: topo, display: "flex", justifyContent: "center", opacity: opacidade }}>
      <div
        style={{
          display: "flex",
          gap: tam * 0.26,
          fontFamily: fontes.titulo ?? fontes.texto,
          fontWeight: 800,
          fontSize: tam,
          letterSpacing: -tam * 0.025,
          textTransform: legenda.caixaAlta ? "uppercase" : "none",
          scale: 0.94 + 0.06 * salto,
          ...(bloco ? { background: cores.cartao, borderRadius: tam * 0.32, padding: `${tam * 0.2}px ${tam * 0.45}px ${tam * 0.26}px`, boxShadow: "0 10px 30px rgba(0,0,0,0.18)" } : {}),
        }}
      >
        {pg.ps.map((p, i) => {
          const prox = pg.ps[i + 1];
          const ativa = t >= p.s - 0.07 && (!prox || t < prox.s - 0.07);
          return (
            <span
              key={i}
              style={{
                color: ativa ? cores.destaque : bloco ? cores.tinta : "#fff",
                ...(bloco ? {} : { WebkitTextStroke: `${tam * 0.18}px #000`, paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)" }),
              }}
            >
              {p.w.replace(/[,.]$/, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};
