# Máquina de VSL

A VSL do teu produto com a tua voz, o teu rosto e cara de edição profissional, feita pelo Claude no teu computador. Você grava 1 minuto uma vez só; daí em diante, cada VSL sai do roteiro, sem gravar mais nada.

É a mesma máquina que fez a VSL da própria Máquina de VSL, com tudo que foi aprendido fazendo ela.

## O que você precisa
- Um computador **Mac, Windows ou Linux**, com 8 GB de memória ou mais e uns 10 GB livres.
- O **[app do Claude](https://claude.com/download)** instalado, com uma assinatura do Claude (Pro ou Max).
- Conta no **[ElevenLabs](https://elevenlabs.io)** num plano que clone voz (o Starter basta).
- Conta na **[fal](https://fal.ai)** com crédito (uma VSL de 5 minutos com avatar custa uns US$ 11; US$ 20 dão folga).
- O celular, pra gravar 1 minuto falando pra câmera.

O resto (Node, ffmpeg, o recorte de fundo e o editor de vídeo) o próprio Claude instala com você no primeiro uso, do jeito certo pro teu sistema.

## Instalar
1. Baixe o **`maquinadevsl-<versão>.zip`** na área de membros e dê dois cliques nele: vira a pasta `maquinadevsl`. Arraste ela pra pasta Documentos.
2. Abra o **app do Claude** e clique na aba **Code**.
3. Clique em **+ Nova sessão**, deixe o ambiente em **Local** e escolha a pasta `maquinadevsl` que está em Documentos.
4. Digite **`/comecar`** e aperte Enter. O Claude confere o teu computador, instala o que faltar, conecta o ElevenLabs e a fal, te guia na gravação de 1 minuto, clona a tua voz e conversa com você sobre o teu produto, o teu público, o teu tom de voz e o teu estilo.

Se em algum momento ele pedir a senha do computador pra instalar alguma coisa, ele te mostra o comando: clique no botão **Terminal** do próprio app, cole e digite a senha (ela não aparece enquanto você digita, é normal).

Prefere o VS Code? A extensão do Claude Code funciona igual: abra a pasta no VS Code e digite `/comecar` no painel do Claude.

## Usar
- **Fazer uma VSL:** diga ao Claude "quero fazer a VSL do meu produto" ou digite **`/vsl`**. Se você ainda não tem roteiro, ele escreve junto com você. Ele mostra o roteiro pra você aprovar, mostra quanto vai custar antes de gastar qualquer centavo, e entrega o vídeo pronto na pasta `out/`.
- **Outra versão:** "testa outro começo", "muda o preço", "essa cena ficou fraca". Ele refaz só o que mudou.
- **Ver e mexer no vídeo:** peça "abre o editor" e ele abre o Remotion Studio no navegador.
- **Algo deu errado:** peça ajuda ao Claude ou rode `node scripts/diagnostico.mjs`.

## O que tem aqui
| Pasta | O que é |
|---|---|
| `.claude/skills/` | O cérebro: `comecar` (instalação guiada), `vsl` (roteiro, edição e o manual técnico) e `atualizar` |
| `aprendizados.md` | Tudo que custou teste, dinheiro e versão medíocre pra descobrir. Cresce com os teus |
| `scripts/` | Voz, avatar, imagem, B-roll, recorte do fundo, render e diagnóstico |
| `editor/` | O editor de vídeo (Remotion), com o kit de peças e as cenas da VSL da Máquina de VSL como exemplo |
| `editor/public/sfx/` | Mais de 100 efeitos sonoros livres |
| `guias/` | Como gravar o teu minuto |
| `referencias/` | Material de mercado de copy, edição e som que embasa o método |

## Atualizar
Quando sair versão nova, baixe o zip novo na área de membros e digite **`/atualizar`** no Claude Code, dentro da pasta da máquina. A tua marca, as tuas VSLs, a tua voz, as tuas chaves e os teus aprendizados não são afetados.

## Termos de uso
Esta máquina é de uso individual de quem comprou. Pode fazer quantas VSLs quiser, pros teus produtos e pros de clientes (inclusive cobrando por elas). O que não pode é redistribuir, revender ou publicar a máquina em si. Créditos e licenças em [CREDITOS.md](CREDITOS.md).
