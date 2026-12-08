# Exemplo: a VSL da Máquina de VSL

A VSL completa (~5 minutos, 9:16) que vende esta máquina, feita com ela. Está aqui pra você e o Claude verem como uma VSL inteira foi montada, não pra servir de molde: a tua nasce do teu roteiro e da tua marca.

| Arquivo | O que é |
|---|---|
| `marca.md` | a marca do Lucas, do jeito que o `/comecar` escreve |
| `roteiro.txt` | o roteiro final, como foi pra voz |
| `plano.md` | o plano cena a cena: o que a voz diz, a composição (janela, avatar grande, conteúdo, B-roll) e o que aparece na tela |
| `avatar.json` | as 11 janelas em que o avatar aparece, com a foto de cada uma |
| `editor/src/vsl/exemplo/` | o código das 36 cenas (`cenas.tsx`), a montagem com legenda e som (`index.tsx`) e as peças com a identidade do Lucas (`base.tsx`) |

Os números: 4:59 de voz, 889 palavras, avatar em 2 minutos dos 5, 11 aparições. Custo: US$ 9,92 de avatar, US$ 0,56 de B-roll, US$ 0,50 de imagens e uns 4.600 caracteres do plano do ElevenLabs.

A mídia (voz, avatares, B-roll, prints) não vem no pacote, por isso esta VSL não aparece no editor. As peças genéricas que nasceram aqui (janela com quebra, avatar no ambiente, cartão, anotação à mão, legenda) estão no kit (`editor/src/kit/pecas.tsx`), lendo a tua marca em vez da do Lucas.
