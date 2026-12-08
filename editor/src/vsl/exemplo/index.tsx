import React from "react";
import { AbsoluteFill, Sequence, getStaticFiles } from "remotion";
import { Mix, Sfx } from "../../kit/Mix";
import { lerp, useT } from "../../kit/tempo";
import { COR, Janela, Legenda, f } from "./base";
import {
  Abre, Ancora, Bonecos, BomDemais, BotaoCena, Broll, Caminhos, Claude, Comentarios, DM, DURACAO, Duvidas, Edicao, Fazer, Fim, Garantia,
  Ia, Juntar, Lado, Lucas, Maquina, Medio, Nicho, Nome, Novo, Paga, Parado, Preco, Promessa, Recebe, Revela, Rosto, S, Trampo, Trava, Tres, Voz, Vozes, apos, fala,
} from "./cenas";

// EXEMPLO (só pra ler): a VSL completa "Máquina de VSL" (~5 min, 9:16), a mesma que vende esta máquina.
// Serve de base pra ver como uma VSL inteira foi montada (cenas no tempo da fala, janelas, mix), não de molde:
// a tua nasce do teu roteiro e da tua marca. Plano: vsl/exemplo/plano.md.
// J = janela com quebra (ele no painel com o ambiente, conteúdo em cima) · G = ele grande · C = conteúdo · B = B-roll.

const cena = (de: number, ate: number, el: React.ReactNode) => (
  <Sequence from={f(de)} durationInFrames={f(ate - de)} premountFor={30}>
    {el}
  </Sequence>
);
type Jn = readonly [number, number];
// trechos em janela (a legenda sobe pra cima da cabeça)
const JANELAS: Jn[] = [S.abre, S.voz, S.promessa, [59.7, S.lucas[1]], [S.trava[0], 72.3], S.vozes, S.tres, S.caminhos, S.botao, S.duvidas];

// B-roll gerado pros vazios (v2, nota do Lucas): se o arquivo existir, entra no começo da cena e a cena começa depois
const TEM = (nome: string) => getStaticFiles().some((x) => x.name === `${DM}/${nome}.mp4`);
const BR = { gravando: { ate: 80.6, ok: TEM("gravando") }, pronto: { ate: 182.9, ok: TEM("pronto") }, editor: { ate: 213.0, ok: TEM("editor") } };

const SOM: Sfx[] = [
  [0.1, "mensagem", 0.35],
  [apos("vende") - 0.05, "mensagem", 0.3],
  [apos("coisa") - 0.05, "mensagem", 0.3],
  [apos("internet") - 0.05, "mensagem", 0.35],
  [apos("vsl") - 0.35, "whoosh", 0.25],
  [apos("vsl") + 0.1, "lapis", 0.3],
  [apos("fazer") - 0.05, "impactPunch_heavy_000", 0.45],
  [S.revela[0], "whoosh", 0.2],
  [S.voz[0], "whip", 0.25],
  [S.claude1[0], "r_tecla", 0.3],
  [apos("voz", 29) - 0.15, "papel", 0.3],
  [apos("rosto", 29) - 0.15, "papel", 0.3],
  [apos("profissional") - 0.25, "papel", 0.3],
  [apos("gravar", 30) - 0.1, "lapis_longo", 0.3],
  [S.maquina[0] + 0.8, "tick_001", 0.3],
  [S.maquina[0] + 1.5, "tick_001", 0.3],
  [S.maquina[0] + 2.2, "tick_001", 0.3],
  [S.maquina[0] + 2.9, "ping", 0.3],
  [S.cafe[0], "whoosh", 0.2],
  [S.lucas[0], "whip", 0.25],
  [apos("travava") - 0.05, "s_grave", 0.4],
  [apos("mais", 72), "lapis_2", 0.3],
  [S.trampo[0] + 0.05, "r_camera", 0.35],
  [apos("errar") - 0.2, "papel", 0.3],
  [apos("capcut") - 0.2, "papel", 0.3],
  [S.cansado[0], "whoosh", 0.2],
  [S.parado[0], "r_relogio", 0.3],
  [apos("ia", 88) - 0.1, "impactPunch_heavy_000", 0.3],
  [apos("boneco") - 0.1, "rabisco", 0.4],
  [S.novo[0], "whoosh", 0.25],
  [apos("juntar") - 0.1, "whoosh", 0.25],
  [apos("editar", 110) - 0.2, "papel", 0.3],
  [apos("ensinar") - 0.1, "mensagem", 0.3],
  [apos("mostra") - 0.05, "mensagem", 0.3],
  [apos("cadê") - 0.05, "mensagem", 0.35],
  [apos("voz", 130) - 0.15, "papel", 0.3],
  [apos("noventa") - 0.1, "ping", 0.3],
  [apos("minuto", 139) - 0.1, "ping", 0.3],
  [apos("roteiro", 168) - 0.2, "r_tecla", 0.3],
  [apos("medíocres") - 0.1, "lapis_longo_2", 0.35],
  [apos("máquina", 180) - 0.15, "impactPunch_heavy_000", 0.35],
  [apos("aulas") - 0.2, "papel", 0.3],
  [apos("começo") - 0.2, "k_impressora", 0.25],
  [apos("doze") - 0.15, "s_grave", 0.4],
  [apos("pagou") - 0.1, "ping", 0.3],
  [apos("sete") - 0.2, "carimbo", 0.5],
  [S.caminhos[0], "whip", 0.2],
  [apos("fechar", 250) - 0.15, "papel", 0.25],
  [apos("sozinho", 250) - 0.3, "papel", 0.25],
  [apos("pronta", 255) - 0.3, "ping", 0.3],
  [apos("resolvi") - 0.15, "mensagem", 0.35],
  [apos("embaixo") - 0.1, "lapis", 0.3],
  [S.fim[0], "whoosh", 0.2],
];

const MaquinaDeVsl: React.FC = () => {
  const t = useT();
  // quanto o painel está na tela (0–1), com rampa de 0,3s nas bordas: a legenda desliza junto, sem pulo (nota do Lucas)
  const painel = Math.max(0, ...JANELAS.map(([a, b]) => (t < a || t >= b ? 0 : Math.min(a === 0 ? 1 : lerp(t, [a, a + 0.3], [0, 1]), lerp(t, [b - 0.3, b], [1, 0])))));
  const sobe = (ini: number) => lerp(t, [ini, ini + 0.3], [0, 1]);
  const desce = (fim: number) => lerp(t, [fim - 0.35, fim], [1, 0]);
  const J = (id: string, de: number, ate: number, inicioAvatar: number, conteudo: React.ReactNode, anima = true, sai = false) =>
    cena(de, ate, <Janela dir={DM} id={id} desde={Math.max(0, de - inicioAvatar)} e={Math.min(anima ? sobe(de) : 1, sai ? desce(ate) : 1)}>{conteudo}</Janela>);
  return (
    <AbsoluteFill style={{ background: COR.escuro }}>
      {J("a1", S.abre[0], S.abre[1], 0, <Abre t={t} />, false)}
      {cena(S.fazer[0], S.fazer[1], <Fazer t={t} />)}
      {cena(S.revela[0], S.revela[1], <Revela t={t} />)}
      {J("a2", S.voz[0], S.voz[1], 10.5, <Voz t={t} />)}
      {cena(S.lado[0], S.lado[1], <Lado t={t} />)}
      {cena(S.claude1[0], S.claude1[1], <Claude t={t} de={S.claude1[0]} ate={S.claude1[1]} trim={9} />)}
      {J("a3", S.promessa[0], S.promessa[1], 29.9, <Promessa t={t} />)}
      {cena(S.maquina[0], S.maquina[1], <Maquina t={t} />)}
      {cena(S.cafe[0], S.cafe[1], <Broll t={t} src={`${DM}/cafe.mp4`} de={S.cafe[0]} ate={S.cafe[1]} />)}
      {cena(S.bomDemais[0], S.bomDemais[1], <BomDemais t={t} />)}
      {cena(S.lucas[0], 59.7, <Lucas t={t} />)}
      {J("a5", 59.7, S.lucas[1], 59.7, <Lucas t={t} />)}
      {J("a5", S.trava[0], 72.3, 59.7, <Trava t={t} />, false, true)}
      {cena(72.3, S.trava[1], <Trava t={t} />)}
      {BR.gravando.ok && cena(S.trampo[0], BR.gravando.ate, <Broll t={t} src={`${DM}/gravando.mp4`} de={S.trampo[0]} ate={BR.gravando.ate} />)}
      {cena(BR.gravando.ok ? BR.gravando.ate : S.trampo[0], S.trampo[1], <Trampo t={t} />)}
      {cena(S.cansado[0], S.cansado[1], <Broll t={t} src="vsl/vendas/v3/cansado.mp4" de={S.cansado[0]} ate={S.cansado[1]} />)}
      {cena(S.parado[0], S.parado[1], <Parado t={t} />)}
      {cena(S.ia[0], S.ia[1], <Ia t={t} />)}
      {cena(S.bonecos[0], S.bonecos[1], <Bonecos t={t} />)}
      {cena(S.novo[0], S.novo[1], <Novo t={t} />)}
      {J("a6", S.vozes[0], S.vozes[1], 99.3, <Vozes t={t} />)}
      {cena(S.onda[0], S.onda[1], <Juntar t={t} />)}
      {cena(S.comentarios[0], S.comentarios[1], <Comentarios t={t} />)}
      {J("a7", S.tres[0], S.tres[1], 126.0, <Tres t={t} />)}
      {cena(S.rosto[0], S.rosto[1], <Rosto t={t} />)}
      {cena(S.edicao[0], S.edicao[1], <Edicao t={t} />)}
      {cena(S.medio[0], S.medio[1], <Medio t={t} />)}
      {BR.pronto.ok && cena(S.nome[0], BR.pronto.ate, <Broll t={t} src={`${DM}/pronto.mp4`} de={S.nome[0]} ate={BR.pronto.ate} />)}
      {cena(BR.pronto.ok ? BR.pronto.ate : S.nome[0], S.nome[1], <Nome t={t} />)}
      {cena(S.recebe[0], S.recebe[1], <Recebe t={t} />)}
      {BR.editor.ok && cena(S.ancora[0], BR.editor.ate, <Broll t={t} src={`${DM}/editor.mp4`} de={S.ancora[0]} ate={BR.editor.ate} />)}
      {cena(BR.editor.ok ? BR.editor.ate : S.ancora[0], S.ancora[1], <Ancora t={t} />)}
      {cena(S.preco[0], S.preco[1], <Preco t={t} />)}
      {cena(S.paga[0], S.paga[1], <Paga t={t} />)}
      {cena(S.garantia[0], S.garantia[1], <Garantia t={t} />)}
      {J("a8", S.caminhos[0], S.caminhos[1], 249.2, <Caminhos t={t} />)}
      {J("a8b", S.botao[0], S.botao[1], 263.7, <BotaoCena t={t} />)}
      {J("a9", S.duvidas[0], S.duvidas[1], 267.5, <Duvidas t={t} />)}
      {cena(S.nicho[0], S.nicho[1], <Nicho t={t} />)}
      {cena(S.fim[0], DURACAO, <Fim t={t} />)}
      <Legenda t={t} fala={fala} y={1290 - 420 * painel} ocultar={[S.fazer as unknown as [number, number], [BR.pronto.ok ? BR.pronto.ate : S.nome[0], S.nome[1]]]} />
      <Mix voz={`${DM}/voz.mp3`} duracao={DURACAO} trilha={{ src: "sfx/w_pad.wav", volume: 0.06, volumeFinal: 0.09 }} sfx={SOM} />
    </AbsoluteFill>
  );
};

export const exemplo = { id: "MaquinaDeVsl", component: MaquinaDeVsl, duracao: DURACAO };
