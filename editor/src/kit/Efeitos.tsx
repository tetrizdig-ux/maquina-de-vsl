import React, { useCallback } from "react";
import { AbsoluteFill } from "remotion";
import { Tela } from "./Tela";
import { rnd, useT } from "./tempo";

// Granulado de filme: ruído novo a cada frame, em baixa resolução e esticado.
export const Grao: React.FC<{ forca?: number }> = ({ forca = 0.07 }) => {
  const d = useCallback((ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    const img = ctx.createImageData(w, h);
    const seed = Math.floor(t * 30);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rnd(i * 0.37 + seed * 101.7) * 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, []);
  return (
    <AbsoluteFill style={{ opacity: forca, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <Tela w={270} h={480} desenhar={d} style={{ width: "100%", height: "100%", imageRendering: "pixelated" }} />
    </AbsoluteFill>
  );
};

// Glitch digital: faixas deslocadas em ciano/vermelho + flash, nas janelas dadas.
export const Glitch: React.FC<{ janelas: [number, number][]; h: number }> = ({ janelas, h }) => {
  const t = useT();
  const j = janelas.find(([a, b]) => t >= a && t < b);
  if (!j) return null;
  const k = (t - j[0]) / (j[1] - j[0]);
  const forca = Math.sin(k * Math.PI);
  const f = Math.floor(t * 30);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: 16 }, (_, i) => {
        const y = rnd(f * 7 + i * 3.3) * h;
        const alt = 4 + rnd(f * 3 + i) * 70 * forca;
        const dx = (rnd(f * 5 + i * 9) - 0.5) * 160 * forca;
        const cor = i % 3 === 0 ? "rgba(0,255,255,0.55)" : i % 3 === 1 ? "rgba(255,30,80,0.55)" : "rgba(255,255,255,0.35)";
        return (
          <div
            key={i}
            style={{ position: "absolute", left: dx, top: y, width: "100%", height: alt, background: cor, opacity: rnd(f + i * 13) > 0.3 ? 1 : 0 }}
          />
        );
      })}
      <AbsoluteFill style={{ background: "#fff", opacity: forca * 0.25 * (f % 2) }} />
    </AbsoluteFill>
  );
};
