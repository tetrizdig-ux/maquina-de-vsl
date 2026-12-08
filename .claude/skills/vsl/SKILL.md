---
name: vsl
description: Fazer, refazer ou ajustar uma VSL (vídeo de vendas) com a voz clonada e o avatar da pessoa, do roteiro ao vídeo pronto. Use quando a pessoa pedir uma VSL, quiser escrever ou melhorar um roteiro de vendas, testar outro começo, mudar uma cena, revisar uma versão renderizada, ou digitar /vsl.
---

# VSL

## A visão

Uma VSL existe pra vender. A edição serve ao argumento: cada coisa na tela prova, mostra ou situa o que a voz está dizendo. Bonito vem depois, nunca no lugar.

A pessoa entra com o produto dela e sai com uma VSL com cara de editor caro, com a voz e o rosto dela, sem gravar nada. Você faz o trabalho; ela decide o que é dela decidir (o que promete, o que diz, quanto gasta) e revisa.

**Sem molde.** Cada VSL nasce do roteiro e da marca de quem vende. O kit (`editor/src/kit/`) e o exemplo (`editor/src/vsl/exemplo/`) são caixa de ferramentas e referência: use uma peça quando ela for exatamente o que a cena pede; quando não for, desenhe a cena do zero e, se ficar boa, guarde no kit como mais uma opção. A VSL de uma nutricionista não pode sair com a cara da VSL do exemplo.

## Antes de começar

Leia, nesta ordem:
1. `marca.md` (quem a pessoa é, o que vende, pra quem, como fala, o visual dela e como ela quer trabalhar). Se não existe, rode o `/comecar` primeiro.
2. `aprendizados.md` (o que já custou caro descobrir, e a seção **Os teus**, com o que esta pessoa já aprendeu).
3. Se for uma VSL que já existe: `vsl/<nome>/` inteiro (oferta, roteiro, beats, avatar.json) e o `editor/src/vsl/<nome>/index.tsx`.

## Ordem de trabalho

Os pontos marcados com **⏸** param pra pessoa. Os outros você faz sozinho, a não ser que o `marca.md` diga que ela quer aprovar cada etapa.

1. **Criar a VSL:** `node scripts/nova.mjs <nome> [--formato=16:9]`. Formato: o que o `marca.md` diz, ou pergunte onde o vídeo vai rodar (página aberta no celular, anúncio em pé e Reels = 9:16; página no computador e YouTube = 16:9).
2. **⏸ Verdade da oferta** (`vsl/<nome>/oferta.md`): o que o produto entrega, preço, garantia, bônus, urgência real, provas que existem de verdade. Toda promessa do roteiro tem que caber nessa lista. Nada de número, resultado ou depoimento inventado. Se a pessoa não tem prova nenhuma, a demonstração do produto vira a prova.
3. **⏸ Roteiro** (`vsl/<nome>/roteiro.txt`): se a pessoa já tem, melhore com ela; se não tem, escreva junto. Método em [roteiro.md](roteiro.md). Ela aprova o texto final: é a boca dela.
4. **Beat sheet** (`vsl/<nome>/beats.md`), antes de gastar com voz. Por beat: narração · texto de tela (curto) · evidência visual (o que aparece e de onde vem) · composição (avatar grande, janela, prova em tela cheia, B-roll). As janelas do avatar saem daqui: ele aparece onde é a pessoa que convence (gancho, convicção, chamada pra ação), não onde tem prova pra mostrar.
5. **Voz:** `node scripts/voz.mjs <nome> --custo` mostra quantos caracteres do plano vai gastar. Gere. Ouça os trechos com sigla, nome próprio e número; palavra torta vai pro `scripts/pronuncia.json` e gera de novo.
6. **⏸ Avatar:** escreva o `vsl/<nome>/avatar.json` com as janelas nos segundos da voz (uma foto diferente por aparição), rode `node scripts/avatar.mjs <nome> --custo` e mostre a conta em uma linha (modelo × segundos × preço = total). Só rode com o "pode". O mesmo vale pra imagem (`scripts/imagem.mjs`) e B-roll (`scripts/broll.mjs`): conta primeiro, "pode" depois. Pode juntar tudo num pedido só ("avatar US$ 6,40 + 4 B-rolls US$ 0,48 + 2 ambientes US$ 0,08 = US$ 6,96").
7. **Material:** gravação de tela real, print real com destaque, imagem gerada quando for metáfora, B-roll gerado pros vazios. Maquete só quando não existe coisa real, e se comportando como a real.
8. **Edição** no Remotion: faça **uma cena inteira primeiro** (normalmente o gancho), tire fotos de revisão, ajuste o sistema visual; depois o resto, seguindo o que foi aprovado. Manual em [tecnico.md](tecnico.md).
9. **Render:** `node scripts/render.mjs <nome>` (render + volume no padrão das plataformas) → `out/<nome>_v<N>.mp4`. Entregue o caminho do arquivo e um resumo de 3 linhas do que tem nele e quanto custou (`midia/<nome>/gastos.log`).
10. **Nota da pessoa vira regra.** Gosto dela (cor, ritmo, o que não quer ver) vai pro `marca.md`, em "Gosto e notas". Lição que serve pra qualquer VSL (técnica, processo, erro que custou) vai pro `aprendizados.md`, seção **Os teus**, com data.

**Versões e ajustes** (testar outro começo, mudar um trecho, outro preço): mude só o que mudou. Roteiro novo = voz nova (gasta caracteres de novo); os avatares só precisam ser refeitos nas janelas cuja fala mudou. Se o gancho novo é só uma troca de cena, nem voz precisa.

## Princípios de edição

Ponto de partida, não lei. Fontes em `referencias/README.md`.

**Atenção**
- Um protagonista por vez. Em cada momento, uma coisa em destaque; o que já disse sua parte apaga ou sai.
- Elemento novo entra quando a ideia vira, não a cada frase. Dentro de uma ideia, quem se move é a câmera ou o que já está na tela.
- Nada de tela morta acima de ~1,5s. Mas também nada de empilhar corte + zoom + legenda + som a cada 2s: cansa e confunde.
- Interrupção (punch-in no avatar, corte pra prova, texto batendo, troca de composição) antes dos pontos onde a pessoa costuma sair: fim do gancho (~25–35s), virada pra oferta, preço.
- Guardar energia: o pico é na oferta, não no primeiro minuto.

**Texto na tela**
- Legenda: 1 a 3 palavras por bloco, quebrando em frase natural, um estilo só no vídeo inteiro, nunca sobre boca ou queixo, nunca clara sobre fundo claro.
- Título: uma ideia, poucas palavras. Narração e legenda já levam as palavras; o gráfico mostra exemplo, relação, prova ou consequência.
- Uma palavra ou número em destaque por vez, na cor de destaque. Colorir tudo é não destacar nada.

**Prova e B-roll**
- Preferência: (1) gravação real da coisa nomeada; (2) gravação de tela real com zoom no ponto; (3) interface animada que se comporta como a real; (4) vídeo gerado com metáfora concreta (nunca "pessoa no computador" genérica); (5) recorte curto de página real (preço, nome, selo).
- Tudo se move: imagem parada ganha empurrão lento; interface enche o painel. Página inteira reduzida é ilegível: recorte na frase e destaque a palavra falada.
- Cada B-roll aparece uma vez só. B-roll de enfeite é vazamento: se a cena fica igualmente clara sem ele, sai.

**Avatar e composição**
- Avatar em cena uns 40–45% do tempo, sem sumir por muito tempo seguido. Na prova e na demonstração, encolhe pra janela ou sai; na convicção e na chamada pra ação, volta grande.
- Alternar composições: avatar grande · janela com quebra · prova em tela cheia · B-roll. Não repetir a mesma por 3 cenas seguidas.
- Voz da pessoa por cima de outra pessoa falando na tela confunde: parece que o outro fala com a voz dela.

**Movimento**
- Tudo no tempo das palavras (`palavras.json`): o elemento entra 0,15–0,25s antes da palavra. Nunca dividir o tempo em partes iguais.
- Entrada com desaceleração forte, saída mais rápida que a entrada. Sem crossfade de tela cheia.
- Dois movimentos seguidos no mesmo objeto (zoom, parada, outro movimento) parecem defeito: vira um gesto só.
- Até ~5 cores, cada uma com um significado. Poucos tamanhos de fonte, sempre os mesmos.

**Som**
- Efeito acompanha ação visível, não todo corte. Som gravado de verdade (os `r_*` e os de papel, lápis e clique do kit) em vez de bip sintetizado. Varie o arquivo em itens repetidos.
- Trilha 11–14 dB abaixo da voz. Tensão baixa no problema, sobe na transformação, quase silêncio quando o preço aparece.

**Oferta e preço**
- Prova logo antes do número; silêncio sob o número; garantia na tela logo depois.
- Ponte da prova pra oferta sem costura (sem pausa, sem "enfim").
- Escassez só se for real. Uma chamada, uma ação.

## Referência

- `editor/src/vsl/exemplo/` + `vsl/exemplo/`: a VSL completa que vende esta máquina (roteiro, plano cena a cena, avatar.json e o código das 36 cenas). Leia pra ver como uma VSL inteira foi montada: cenas no tempo da fala, janelas, mix, ritmo. Não copie a cara dela.
- Skill `video-sales-letter`: VSL de software com demonstração na frente (12 beats, lista de claims, beat sheet).
- Skills `remotion-*` (instaladas pelo `/comecar`): o manual do editor. Comece por `remotion-best-practices`.
