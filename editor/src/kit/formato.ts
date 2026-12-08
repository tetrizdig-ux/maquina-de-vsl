import { useVideoConfig } from "remotion";

// Formatos que a máquina faz. Cada VSL escolhe o seu no registro (composicao.formato).
export type Formato = "9:16" | "16:9";
export const DIMENSOES: Record<Formato, { w: number; h: number }> = {
  "9:16": { w: 1080, h: 1920 }, // celular: Reels, anúncio em pé, página aberta no celular
  "16:9": { w: 1920, h: 1080 }, // página no computador, YouTube
};

// Zona segura: fora dela a interface cobre o vídeo. No 9:16 é a do Reels/TikTok (abas em cima, legenda do post
// e botões embaixo e à direita); no 16:9 é a barra do player embaixo.
export const SEGURO: Record<Formato, { topo: number; base: number; lados: number }> = {
  "9:16": { topo: 180, base: 420, lados: 90 },
  "16:9": { topo: 60, base: 120, lados: 120 },
};

export const useFormato = () => {
  const { width: w, height: h } = useVideoConfig();
  const formato: Formato = h > w ? "9:16" : "16:9";
  return { w, h, formato, vertical: formato === "9:16", seguro: SEGURO[formato] };
};

// Registro de uma VSL (exportado como `composicao` em src/vsl/<nome>/index.tsx).
export type VSL = { id: string; component: React.FC; duracao: number; formato: Formato };
