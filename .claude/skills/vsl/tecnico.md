# Manual técnico

Todos os comandos rodam da raiz da máquina (`node scripts/...`). No PowerShell, um comando por vez (sem `&&`).

## Onde fica cada coisa

| Caminho | O que é |
|---|---|
| `marca.md` | quem a pessoa é, o visual e o tom dela (vale pra todas as VSLs) |
| `vsl/<nome>/` | o que é texto e decisão: `oferta.md`, `roteiro.txt`, `beats.md`, `avatar.json` |
| `editor/src/vsl/<nome>/` | a edição: `index.tsx` (cenas, legenda, som) e `palavras.json` (tempo de cada palavra) |
| `editor/src/vsl/marca.ts` | a marca em código (cores e fontes), escrita a partir do `marca.md` |
| `editor/public/vsl/<nome>/` | a mídia que o vídeo usa: `voz.mp3`, avatares `.webm`, imagens, B-roll |
| `editor/src/kit/` | peças reaproveitáveis (opcionais) |
| `midia/base/` | a gravação de base, os quadros e as fotos escolhidas (`fotos/`) |
| `midia/<nome>/` | o que foi gerado pra uma VSL: voz, avatares brutos, `gastos.log`, `pedidos-fal.log` |
| `out/` | vídeos prontos e fotos de revisão |

## Pipeline

1. `node scripts/nova.mjs <nome> [--formato=16:9]` cria as pastas e a composição (aparece sozinha no editor; o `id` é o próprio nome).
2. `node scripts/voz.mjs <nome> [--custo]`: ElevenLabs v4 com a voz do `.env`. Salva `midia/<nome>/voz.mp3` e `palavras.json` e já copia os dois pro editor.
3. `vsl/<nome>/avatar.json`: `[{ "id": "a1", "de": 0.0, "ate": 8.7, "foto": "base/fotos/q40.jpg" }]`. Segundos da voz; foto relativa a `midia/`. Use `palavras.json` pra achar o segundo exato do começo e do fim de cada frase.
4. `node scripts/avatar.mjs <nome> --custo` → com o "pode", sem `--custo`. Gera só as janelas (`--so=a3,a5` refaz algumas), apara, e recorta o fundo no computador (~18s de processamento por segundo de vídeo) → `editor/public/vsl/<nome>/<id>.webm`, transparente. `--res=1080P` dobra o preço; não precisa.
5. `node scripts/imagem.mjs <nome> <arquivo> "<prompt>" [--n=2] [--custo]`: Seedream 4.5, no formato da VSL → `public/vsl/<nome>/<arquivo>.jpg`. Ambiente do avatar, cena de metáfora.
6. `node scripts/broll.mjs <nome> <arquivo> <segundos> "<prompt>" [--custo]`: vídeo gerado (MiniMax H3 Max Turbo, 3–4s), no formato da VSL → `public/vsl/<nome>/<arquivo>.mp4`. Prompt concreto e filmável: quem, onde, fazendo o quê, luz, câmera.
7. Edição em `editor/src/vsl/<nome>/index.tsx`.
8. `node editor/scripts/fotos.mjs <nome> 1.2 4.5 13`: fotos de revisão em `out/fotos/` (e uma grade lado a lado). Olhe sempre antes de renderizar.
9. `node scripts/render.mjs <nome>` → `out/<nome>_v<N>.mp4` com o volume masterizado (-14 LUFS). `--de=30 --ate=60` renderiza só um trecho pra conferir.

Editor ao vivo (pra pessoa ver e mexer): `npm run dev --prefix editor` abre o Remotion Studio no navegador.

## Custos (outubro de 2026)

| O quê | Preço |
|---|---|
| Avatar MiniMax H3 Max 768P | US$ 0,08/s (mínimo 5s por chamada; ×1,2 acima de 15s) |
| Avatar 1080P | US$ 0,16/s |
| B-roll H3 Max Turbo 768P | US$ 0,04/s |
| Imagem Seedream 4.5 | US$ 0,04 cada |
| Voz ElevenLabs v4 | caracteres do plano |
| Recorte do fundo | grátis (roda no computador) |

Preço muda: se a fal cobrar diferente do que o script mostrou, confira a página do modelo, atualize o script e anote no `aprendizados.md`. Pedido que travou ou foi mandado por engano: o link de cancelar está no `midia/<nome>/pedidos-fal.log`.

## O kit

Tudo opcional. Importar de `../../kit/...`.

- **`marca.tsx`**: `ComMarca` (envolve a VSL inteira com a marca do `../marca`), `useMarca()` (cores e fontes dentro de qualquer peça). Cor em hexadecimal `#RRGGBB`.
- **`formato.ts`**: `useFormato()` → `{ w, h, vertical, seguro }`. Desenhe com `w` e `h`, nunca com 1080/1920 fixos, se a peça for servir nos dois formatos. `seguro` é a margem que a interface do app cobre.
- **`legenda.tsx`**: `Legenda` (palavra falada na cor de destaque; estilo `bloco` ou `contorno`, vindo da marca), `criarFala(palavras)` → `em("palavra", n)` e `apos("palavra", segundo)`, que dão o segundo exato de uma palavra. Use sempre isso em vez de digitar segundos: se o roteiro mudar, a cena acompanha (e erra alto se a palavra sumiu).
- **`pecas.tsx`**: `Fundo`, `Escuro`, `Cartao`, `Celular`, `Mao` (anotação que se escreve), `Traco`/`Seta`/`Svg` (traço que se desenha), `Broll` (tela cheia com empurrão lento), `AvatarAmbiente` (avatar grande sobre o ambiente), `Janela` + `janela(w, h)` (janela com quebra e as posições do conteúdo e da legenda), `f(segundos)` → quadros, `entra(t, ini)`.
- **`Mix.tsx`**: `Mix` com a voz, trilha (com crescendo ou envelope), loops de ambiente e efeitos `[segundo, "arquivo", volume]` de `public/sfx/`.
- **`tempo.ts`**: `useT()` (segundo atual), `lerp`, `janela`, `pop`, `pulso`, `tremor`, `rnd`.
- **`Efeitos.tsx`**: `Grao` (granulado de filme), `Glitch`.

Peça nova que ficou boa numa VSL e serve pra outras: mova pro kit, lendo a marca e o formato em vez de cor e tamanho fixos.

## Como montar as cenas

- Cada cena num `<Sequence from={f(ini)} durationInFrames={f(fim - ini)} premountFor={30}>`, e dentro dela use o tempo absoluto `t` (do `useT()` no componente de cima, passado por prop). Assim os tempos batem com o `palavras.json` sem conta de deslocamento.
- Guarde os intervalos das cenas num objeto (`const S = { gancho: [0, 8.6], ... }`) tirado das frases da voz, como no exemplo.
- **Avatar:** `<OffthreadVideo transparent muted>` (as peças já fazem). Cada vídeo dentro do próprio `<AbsoluteFill>`: solto, o segundo vai pra baixo do primeiro e sai do quadro. Quando a cena começa depois do início da janela do avatar, passe `desde = inicioDaCena - inicioDaJanela`.
- **Janela entrando e saindo:** `e` de 0 a 1 com ~0,3s de rampa; a legenda troca de lugar com fade (`opacidade`), nunca deslizando.
- **B-roll opcional:** `getStaticFiles().some((x) => x.name === "vsl/<nome>/cafe.mp4")` deixa a cena funcionar antes do B-roll existir.
- **Legenda escondida** (`ocultar`) nos trechos em que a tela já tem o texto grande; confira que nenhum B-roll caiu dentro de um trecho escondido.

## 16:9

- Janela com quebra: o painel fica à direita, o conteúdo à esquerda, a legenda embaixo do conteúdo (`janela(w, h)` dá tudo).
- Avatar grande: a pessoa (gravada em pé) fica centralizada, da cintura pra cima.
- Ambiente e B-roll gerados já saem no formato da VSL.
- Zona segura: só a barra do player embaixo.

## Problemas comuns

- **Erro de WebGL/OpenGL/GPU** no render ou nas fotos: rode com `GL=swangle` na frente (`GL=swangle node scripts/render.mjs <nome>`; no PowerShell, `$env:GL="swangle"` antes). Funcionando, anote no `marca.md` em "Como eu trabalho".
- **Render lento ou travando com 8 GB:** feche outros programas; renderize por trechos (`--de/--ate`) pra conferir.
- **Avatar com fundo sobrando** (cadeira, objeto): o recorte leva junto o que encosta na pessoa. Troque a foto por um quadro em que ela está solta, ou cubra com conteúdo.
- **Palavra que não acha** (`em()` dá erro): a palavra mudou no roteiro novo. Ache a nova no `palavras.json`.
- **Algo quebrou depois de mexer no kit:** `node editor/node_modules/typescript/bin/tsc --noEmit -p editor` mostra onde.
