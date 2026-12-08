# Aprendizados

Tudo que custou teste, dinheiro ou uma versão medíocre pra descobrir, desde a primeira VSL feita com esta máquina (outubro de 2026). O Claude lê isto antes de fazer qualquer VSL. São pontos de partida, não lei: a tua VSL nasce do teu roteiro e da tua marca.

No fim tem a seção **Os teus**, onde entra o que você aprender fazendo as tuas.

## Gasto

- **Toda chamada paga mostra a conta antes e espera o "pode".** A primeira VSL perdeu US$ 12 num teste rodado sem perguntar, animando 22 segundos inteiros em 4 modelos quando bastavam 5 segundos em um. Todo script que gasta tem `--custo`, que só mostra a conta.
- **Gere só o que vai ser usado.** O avatar só existe nas janelas em que aparece; o resto do vídeo é edição com a voz por cima. Teste de modelo novo: clipe de ~5 segundos.
- **Quanto custa de verdade** (VSL de 5 minutos, 11 aparições do avatar, cerca de 2 minutos de avatar no total): avatar US$ 9,92, B-roll gerado US$ 0,56, imagens US$ 0,50. A voz sai dos créditos do plano do ElevenLabs (~4.600 caracteres). Refazer 3 avatares que saíram feios custou mais US$ 2,46.
- Cada gasto fica anotado em `midia/<vsl>/gastos.log`. Pedido mandado pra fal fica em `midia/<vsl>/pedidos-fal.log` na hora, com o link de cancelar.

## Avatar

- **Modelo: MiniMax H3 Max** (foto + áudio, via fal). Foi o mais natural de todos os testados, gera em ~30s e aceita até 15 minutos. Pede no mínimo 5s de áudio: janela curta vai com a fala vizinha e o script apara depois.
- **768P basta.** O avatar é coadjuvante e quase sempre aparece menor que a tela. 1080P custa o dobro (US$ 0,16/s contra 0,08).
- **A foto é o rosto "em repouso" do vídeo inteiro.** O modelo anima a partir dela, então rosto pego no meio de um movimento (nariz franzido, boca em biquinho de "o", olho fechando) vira o rosto da pessoa no clipe todo. Escolha quadros com cara de rosto normal; boca levemente aberta ou dente à mostra não atrapalham. Na primeira VSL, o quadro relaxado gerou o melhor avatar e o de biquinho, o pior.
- **Uma pose diferente por aparição.** A mesma foto em todas as janelas fica com cara de loop.
- **Cuidado com o fim do clipe.** No último segundo o modelo às vezes começa um gesto (apontar pra tela) que vira lixo no corte. Corte a cena antes do gesto e cubra com conteúdo.
- **Avatar que saiu feio não fica grande.** Vai pra janela (pequeno) ou some atrás de B-roll e conteúdo. Só gere de novo se não tiver onde esconder.
- **Recorte do fundo no computador** (RobustVideoMatting, grátis): o cabelo sai fio a fio. O que está grudado na pessoa sai junto (a cadeira de encosto atrás dela ficou no recorte), por isso a gravação de base pede parede lisa e nada atrás.
- **Sem parede branca.** Com o recorte limpo, a pessoa vai pra um ambiente que poderia existir: canto de trabalho vivido e imperfeito, luz natural. Nem a parede de gravação, nem sala perfeita de banco de imagem. Gerado no Seedream 4.5 (`scripts/imagem.mjs`), com prompt pedindo "foto comum de iPhone", bagunça leve e nada simétrico. O Seedream ganhou do Nano Banana Pro nesse uso.

### Modelos testados (outubro de 2026)

| Modelo | Como funciona | Resultado |
|---|---|---|
| **MiniMax H3 Max** | foto real + áudio | **escolhido**: o mais natural |
| HeyGen Lipsync Precision | vídeo real, troca só a boca | bom, mas exige vídeo de base com áudio |
| sync-3 | vídeo real, troca só a boca | lábio rosa demais |
| Mirage Avatar X | gera do zero com o vídeo de referência | caro (US$ 1,50/5s) e lento (~5 min) |
| VEED Fabric, Kling Avatar v2 Pro, OmniHuman 1.5 | foto + áudio | cara de boneco, biquinho exagerado, corpo parado |
| Seedance 2.5 | áudio só como referência | ele gera a fala dele: a boca não bate com a voz da VSL |
| LTX 2.5 | áudio pra vídeo | no máximo 10s |
| Creatify Boreal | foto + áudio | validado só em inglês |

Foto gerada por IA da pessoa (em vez de quadro da gravação real) ficou com cara de foto 3x4 e piorou todos os modelos. Use sempre quadro da gravação de base.

## Voz

- **ElevenLabs v4 com a voz clonada** (Instant Voice Clone, 1 minuto de áudio limpo basta). A API devolve o tempo de cada letra, e daí sai a legenda e o tempo de cada cena sem precisar transcrever.
- **Palavra torta na voz** (sigla, nome em inglês, marca): entra no `scripts/pronuncia.json` com a forma falada. O roteiro e a legenda continuam escritos certo.
- **Roteiro pra ser falado:** número por extenso quando a voz tropeça ("doze vezes de quinze reais"), frase curta, pontuação marcando a respiração.

## Edição

O que fez a primeira versão ficar medíocre mesmo funcionando:

- **Tela repetindo a voz.** Narração "essa voz é clonada" + legenda "ESSA VOZ É CLONADA" + título "VOZ CLONADA". A tela acrescenta (o exemplo, a prova, a consequência), não repete.
- **Maquete no lugar de prova.** Timeline falsa, player falso, terminal falso. Num vídeo que diz "isso funciona de verdade", maquete é o pior sinal. Interface simulada, quando não tem como gravar a real, se comporta como a real (chat com cabeçalho fixo e mensagens rolando por dentro, nada que o app de verdade não faria).
- **Cara de PowerPoint.** Cada cena = um título + um cartão pequeno flutuando no vazio. Interface pequena no meio do nada é o sinal mais rápido de "edição feita por IA".
- **Uma composição só.** Mesmo fundo, mesmo lugar do avatar, mesmo título em cima. Nada muda de forma, então nada chama atenção.
- **Copy sobre quem fez, não sobre quem assiste.** O espectador precisa se ver ali: o problema dele, o que ele ganha.
- **Material cru exibido não é edição.** Gravação bruta com "REC" por cima ficou fraco. Material real entra transformado por uma ideia (1 take vira 4, 9, 16 e desaba numa timeline lotada).

O que fez a versão final funcionar:

- **O avatar é coadjuvante, o conteúdo é o protagonista.** A pessoa situa e convence nos momentos certos (gancho, convicção, chamada pra ação); quem segura o vídeo é o motion, a imagem e a prova. Avatar bom não é perfeito, e tela cheia nele expõe o defeito.
- **Janela com quebra:** conteúdo grande, a pessoa num painel arredondado com o ambiente, e a cabeça passando por cima da borda do painel. Peça `Janela` no kit.
- **B-roll aparece sozinho, em tela cheia.** Nunca dentro da janela (o painel cobre a ação e vira "uma pessoa olhando pra baixo") e nunca no começo do vídeo: o primeiro quadro precisa ser entendido na hora.
- **B-roll gerado (MiniMax H3 Max Turbo, `scripts/broll.mjs`) ganhou do banco de vídeo.** A cena gerada encaixa no que a fala pede; vídeo de banco pareceu genérico.
- **Nada de tela vazia enquanto a voz fala.** Cena que começa "esperando a palavra" com o fundo sozinho perde gente. O conteúdo já entra no primeiro quadro; o vazio que sobra vira B-roll.
- **Não repetir o mesmo visual pra ideias parecidas.** A mesma tela usada 3 vezes pra 3 frases parecidas ficou repetitiva: cada menção ganha um visual próprio.
- **Prova social é print real**, recortado de verdade e com nome. Nunca simulação.
- **Nada some de repente.** A janela que sai desce animada (~0,35s); corte seco só quando é intencional (soco, virada).
- **Legenda troca de lugar com fade, nunca deslizando.** Deslizar da posição da janela pra de baixo fez a legenda passar por cima do rosto no caminho.
- **Na janela, a legenda fica acima da cabeça, sem encostar**, e o conteúdo de cima termina antes dela (`janela(w, h)` no kit dá as posições).
- **Legenda com margens iguais** dos dois lados. Margem maior de um lado deixou a legenda visivelmente fora do centro.
- **Conferir a legenda em cima de cada B-roll novo.** Um B-roll que caiu num trecho de "legenda escondida" ficou sem legenda.

## Processo

- **Uma cena inteira primeiro.** Renderiza, olha no mudo, ajusta o sistema visual. Só depois o resto, seguindo o que foi aprovado.
- **Defeito vira regra aqui, não só conserto no vídeo.** Se algo deu errado uma vez, anote nesta página (seção Os teus) pra não acontecer na próxima VSL.
- **Não renderizar várias versões por detalhe imperceptível.** Foto de revisão (`editor/scripts/fotos.mjs`) mostra quase tudo; render inteiro só quando muda o vídeo de verdade.

## Os teus

O que você e o Claude aprenderem fazendo as tuas VSLs entra aqui, com a data. O `/atualizar` não mexe nesta seção.
