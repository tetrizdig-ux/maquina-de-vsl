import React, { useLayoutEffect, useRef } from "react";
import { useT } from "./tempo";

// Canvas redesenhado a cada frame a partir do tempo absoluto.
export const Tela: React.FC<{
  w: number;
  h: number;
  desenhar: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void;
  style?: React.CSSProperties;
}> = ({ w, h, desenhar, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const t = useT();
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    desenhar(ctx, t, w, h);
    ctx.restore();
  }, [t, w, h, desenhar]);
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: 0, top: 0, ...style }} />;
};
