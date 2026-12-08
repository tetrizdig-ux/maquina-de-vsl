import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { GANHO_SFX } from "./somGlobal";

// [segundo, nome do arquivo em public/sfx sem .wav, volume]
export type Sfx = [number, string, number];
export type Loop = { src: string; ini: number; fim: number; volume: number; fade?: number };

export type MixProps = {
  voz: string; // caminho em public/
  duracao: number; // duração total (s)
  // `envelope` [segundo, volume] substitui a curva padrão (ex.: vlog — música baixa na fala, alta na montagem)
  trilha?: { src: string; volume: number; crescendoEm?: number; volumeFinal?: number; envelope?: [number, number][]; inicio?: number };
  loops?: Loop[];
  sfx?: Sfx[];
};

// Voz + trilha de fundo + loops (ambiente) + efeitos pontuais. A masterização final (-14 LUFS) é feita depois no ffmpeg.
export const Mix: React.FC<MixProps> = ({ voz, duracao, trilha, loops = [], sfx = [] }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <>
      <Audio src={staticFile(voz)} />
      {trilha && (
        <Audio
          src={staticFile(trilha.src)}
          trimBefore={trilha.inicio ? f(trilha.inicio) : undefined}
          volume={(fr) => {
            if (trilha.envelope)
              return interpolate(fr, trilha.envelope.map(([s]) => f(s)), trilha.envelope.map(([, v]) => v), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            // crescendo preso entre o fade de entrada e o de saída (crescendoEm perto do fim quebrava o interpolate)
            const cresce = Math.min(Math.max(trilha.crescendoEm ?? duracao - 2, 1.8), duracao - 1.5);
            return interpolate(
              fr,
              [0, f(1.2), f(cresce - 0.5), f(cresce + 0.5), f(duracao - 0.9), f(duracao)],
              [0, trilha.volume, trilha.volume, trilha.volumeFinal ?? trilha.volume * 1.7, trilha.volumeFinal ?? trilha.volume * 1.7, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
          }}
        />
      )}
      {loops.map((l, i) => {
        const dur = f(l.fim - l.ini);
        const fade = f(l.fade ?? 0.5);
        return (
          <Sequence key={`l${i}`} from={f(l.ini)} durationInFrames={dur} premountFor={fps}>
            <Audio
              src={staticFile(l.src)}
              loop
              volume={(fr) => interpolate(fr, [0, fade, dur - fade, dur], [0, l.volume, l.volume, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            />
          </Sequence>
        );
      })}
      {sfx.map(([s, nome, vol], i) => (
        <Sequence key={`s${i}`} from={Math.max(0, f(s))} premountFor={fps}>
          <Audio src={staticFile(`sfx/${nome}.wav`)} volume={vol * GANHO_SFX} />
        </Sequence>
      ))}
    </>
  );
};
