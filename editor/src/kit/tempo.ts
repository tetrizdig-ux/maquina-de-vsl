import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// Utilidades de tempo do kit. Tudo trabalha em SEGUNDOS ABSOLUTOS do vídeo final,
// porque as batidas de cada corte vêm direto do tempo das palavras (palavras.json).
export const FPS = 30;

export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

// interpolate com clamp; easing padrão "expo out"
export const lerp = (
  t: number,
  ent: [number, number],
  sai: [number, number],
  easing: (n: number) => number = Easing.bezier(0.16, 1, 0.3, 1),
) =>
  interpolate(t, ent, sai, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// 0 fora da janela, sobe em fadeIn, desce em fadeOut
export const janela = (t: number, ini: number, fim: number, fadeIn = 0.25, fadeOut = 0.25) =>
  Math.min(lerp(t, [ini, ini + fadeIn], [0, 1]), lerp(t, [fim - fadeOut, fim], [1, 0]));

// entrada com overshoot elástico (0 → 1)
export const pop = (t: number, ini: number, dur = 0.45) => {
  const x = Math.max(0, Math.min(1, (t - ini) / dur));
  if (x <= 0) return 0;
  const c4 = (2 * Math.PI) / 3;
  return x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
};

// decaimento a partir de cada batida (bom pra pulsos, socos de zoom, flashes)
export const pulso = (t: number, batidas: number[], velocidade = 9, forca = 1) =>
  batidas.reduce((s, b) => s + (t >= b ? forca * Math.exp(-(t - b) * velocidade) : 0), 0);

// pseudo-aleatório determinístico (mesma semente = mesmo valor em todo frame)
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// tremor de câmera que decai a partir de `ini`
export const tremor = (t: number, ini: number, forca = 18, dur = 0.5) => {
  const k = t - ini;
  if (k < 0 || k > dur) return { x: 0, y: 0 };
  const a = forca * (1 - k / dur) ** 2;
  return { x: Math.sin(k * 90) * a, y: Math.cos(k * 77) * a * 0.7 };
};

// soma vários tremores
export const tremores = (t: number, lista: [number, number?, number?][]) =>
  lista.reduce(
    (acc, [ini, forca, dur]) => {
      const s = tremor(t, ini, forca, dur);
      return { x: acc.x + s.x, y: acc.y + s.y };
    },
    { x: 0, y: 0 },
  );
