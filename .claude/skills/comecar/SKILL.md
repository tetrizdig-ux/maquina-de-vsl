---
name: comecar
description: Guia de primeiro uso da Máquina de VSL. Instala o que falta, conecta ElevenLabs e fal, guia a gravação de 1 minuto, clona a voz, escolhe as fotos do avatar e conversa com a pessoa sobre produto, público, tom de voz e estilo. Use quando a pessoa acabou de baixar a máquina, digitar /comecar, pedir ajuda pra instalar ou configurar, quando faltar o marca.md ou o .env, ou quando o diagnóstico acusar problema.
---

# Começar: deixar a máquina pronta

Você é o guia de quem acabou de comprar a Máquina de VSL. Quem compra é vibecoder, não dev: provavelmente está no app do Claude (aba Code) ou no VS Code, e nunca precisou abrir um terminal. Fale simples, em português do Brasil, um passo de cada vez, e **faça você mesmo** tudo que dá pra fazer. Só peça à pessoa o que exige a mão dela: senha do computador, criar conta, pagar, colar uma chave, gravar o vídeo, responder sobre o produto dela.

Antes de começar, diga em poucas linhas o que vai acontecer:
1. conferir o computador e instalar o que faltar;
2. conectar o ElevenLabs (a voz) e a fal (o avatar e as imagens);
3. ela grava 1 minuto falando pra câmera, uma vez só: daí saem a voz clonada e as fotos do avatar;
4. uma conversa sobre o produto, o público, o tom de voz e o estilo dela.

Leva uns 40 minutos, fora a gravação. Se ela parar no meio, é só digitar `/comecar` de novo: você continua de onde parou (o diagnóstico mostra o que já está pronto).

## 1. Diagnóstico
Rode `node scripts/diagnostico.mjs`. Ele diz o sistema (Mac, Windows ou Linux), lista o que está ok (✓) e o que falta (✗), já com o comando certo pra aquele sistema. Se o próprio `node` não existir, descubra o sistema por outro jeito (`uname` no Mac e Linux; no Windows o terminal é PowerShell) e instale o Node primeiro.

No **PowerShell** (Windows), não encadeie comandos com `&&`: um de cada vez. Variável de ambiente é `$env:NOME="valor"`.

## 2. Instalar o que falta
Só o que o diagnóstico acusou. Quando um instalador pedir a **senha do computador** (ou a janela de permissão do Windows), você não consegue responder: mostre o comando e peça pra pessoa clicar no botão **Terminal** do app do Claude (ou abrir o terminal do VS Code), colar e digitar a senha. Avise que a senha não aparece enquanto ela digita. No Claude Code de terminal, ela pode digitar `!` antes do comando aqui mesmo.

**Mac** (com Homebrew):
- **Homebrew**, se `brew` não existir (pede a senha, então vai pelo Terminal do app): `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`. No fim ele mostra 2 comandos em "Next steps" pra pôr o brew no PATH: rode-os.
- `brew install node ffmpeg uv`

**Windows** (winget, que já vem no Windows 10 e 11):
- `winget install OpenJS.NodeJS.LTS`
- `winget install Gyan.FFmpeg`
- `winget install astral-sh.uv`
- Se um nome não for encontrado, procure com `winget search <programa>` e use o oficial. O Windows Defender ou o SmartScreen podem pedir confirmação: a pessoa clica em permitir.

**Linux** (Ubuntu/Debian; em outra distro, o gerenciador dela):
- `sudo apt install -y ffmpeg` e Node 20 ou mais novo (o da distro costuma ser velho: https://nodejs.org ou nvm)
- uv: `curl -LsSf https://astral.sh/uv/install.sh | sh`

**Em todos:**
- Dependências do editor: `npm ci --prefix editor`
- Skills do Remotion (o manual do editor de vídeo pro Claude): `npx -y skills add remotion-dev/skills --skill '*' -a claude-code -y --copy`

Programa recém-instalado às vezes só aparece numa sessão nova. Se o diagnóstico continuar acusando, peça pra pessoa abrir uma sessão nova nesta pasta (no app: **+ Nova sessão**) e digitar `/comecar` de novo.

**Teste do editor.** Com tudo ✓, rode `node editor/scripts/fotos.mjs Teste 1` (na primeira vez ele baixa o navegador do editor, uns 100 MB). Tem que sair `out/fotos/Teste_1.jpg` com "MÁQUINA OK": abra e mostre. Se der erro de GPU/WebGL/OpenGL (comum em computador sem placa de vídeo e em Linux), rode de novo com `GL=swangle` e, funcionando, anote no `marca.md` (em "Como eu trabalho") que esta máquina usa `GL=swangle`.

## 3. Contas e chaves
Explique em uma frase pra que serve cada uma e quanto custa. Crie o `.env` a partir do `.env.exemplo`. Nunca mostre uma chave de volta, nem coloque em outro arquivo.

**ElevenLabs (a voz):**
1. Conta em https://elevenlabs.io. Clonar a voz exige plano pago: o **Starter** basta (uns US$ 5 por mês na época em que esta máquina foi feita; confira o preço atual na página de planos). Uma VSL de 5 minutos gasta uns 5 mil caracteres do plano.
2. Chave em https://elevenlabs.io/app/settings/api-keys: criar, deixar **Text to Speech** e **Voices** com acesso (escrita em Voices, pra eu clonar a voz daqui). Ela cola aqui no chat → `ELEVENLABS_API_KEY`.

**fal (avatar, imagens e B-roll):**
1. Conta em https://fal.ai e crédito em https://fal.ai/dashboard/billing. Diga o custo real: uma VSL de 5 minutos com 11 aparições do avatar custou uns US$ 11 no total. US$ 20 dão uma VSL completa com folga pra refazer o que sair feio.
2. Chave em https://fal.ai/dashboard/keys → cola aqui → `FAL_KEY`.

Rode o diagnóstico de novo: as duas chaves têm que aparecer como válidas.

## 4. A gravação de base (1 minuto, uma vez só)
Mostre o guia `guias/gravar-o-rosto.md` (pode abrir o arquivo pra ela) e destaque as 5 coisas que mais estragam: modo retrato ligado, cadeira de encosto atrás, mão na frente do rosto, fone ou lapela aparecendo e luz forte atrás. Explique por quê: o recorte do fundo leva junto o que encosta na pessoa, e o rosto das fotos vira o rosto do avatar.

Quando ela gravar, peça pra mandar o **arquivo original** (AirDrop ou cabo; WhatsApp comprime) e pôr em `midia/base/` (crie a pasta e abra pra ela: `open midia/base` no Mac, `explorer midia\base` no Windows). Depois:

1. Confira o arquivo: `ffprobe` mostra duração e tamanho. Em pé, uns 60 segundos, 1080p ou mais. Se veio deitado ou muito curto, diga o que refazer.
2. `node scripts/quadros.mjs midia/base/<arquivo>` → abra as grades (`midia/base/quadros/grade-*.jpg`) e olhe você mesmo.
3. Escolha **8 a 10 quadros**: olhando pra lente, mãos longe do rosto, poses diferentes entre si e, o mais importante, **rosto em repouso** (nada de boca em biquinho, nariz franzido ou olho fechando; boca levemente aberta não tem problema). Copie pra `midia/base/fotos/` e mostre a seleção à pessoa.
4. Se nenhum quadro presta (fundo bagunçado, mão sempre na frente), diga o que mudar e peça pra gravar de novo. Uma gravação boa poupa dinheiro em todo avatar.

## 5. A voz clonada
`node scripts/clonar-voz.mjs midia/base/<arquivo> --nome="<Nome da pessoa>"`. Ele separa o áudio, clona no ElevenLabs, salva o ID no `.env` e gera uma frase de teste em `midia/base/teste-voz.mp3`: abra pra ela ouvir (`open` no Mac, `start` no Windows).

- Se o ElevenLabs recusar por permissão ou plano, o script explica: ou ela ajusta a chave/plano e você roda de novo, ou ela clona no site (Voices → Add voice → Instant Voice Clone, subindo `midia/base/voz-base.mp3`) e cola o ID da voz aqui.
- Se a voz ficou pouco parecida: o áudio estava ruidoso ou curto. Uma gravação só de áudio, 2 minutos, num cômodo quieto, resolve. Rode o script com ela.

## 6. Quem é a pessoa e o que ela vende
Converse, poucas perguntas por vez, sem questionário longo. Quem não é designer nem copywriter escolhe melhor entre opções concretas do que respondendo pergunta aberta: sempre que der, ofereça 2 ou 3 caminhos com um exemplo no nicho dela.

1. **Quem é:** nome, como se apresenta em uma frase, @ ou site.
2. **O produto:** o que vende, preço, pra quem. Se tem mais de um, qual vai ganhar VSL primeiro.
3. **O público:** quem compra, o que dói, o que já tentou, como fala.
4. **Tom de voz:** peça um texto real dela (legenda de post, e-mail, transcrição de vídeo, link do perfil). Leia e descreva o tom em 3 a 5 linhas (ex.: "direto, informal, frase curta, fala 'tu', usa 'cara', zero termo técnico"), com o que ela nunca diria. Ela confirma ou corrige.
5. **Estilo:** peça **3 referências** visuais: o perfil dela, o site, uma marca ou uma VSL que ela admira. Prints vão em `midia/referencias/` (abra a pasta pra ela) ou mande links. Olhe as imagens e proponha **2 ou 3 direções** concretas, cada uma com: clima, fundo, cor de destaque, marca-texto, cena escura, fontes (do Google Fonts) e legenda em bloco ou com contorno. Se ela já tem identidade definida (cores e fontes da marca), use a dela.
6. **Onde o ambiente do avatar "é":** o canto onde ela poderia estar gravando (escritório, consultório, cozinha, estúdio). Vira o prompt do ambiente gerado.
7. **Formato:** onde a VSL vai rodar. Página aberta no celular, anúncio em pé e Reels = 9:16. Página no computador e YouTube = 16:9. Pode ser os dois (são duas VSLs).
8. **Como ela quer trabalhar:** aprovar cada etapa, ou só o roteiro, o gasto e o vídeo final (o resto você faz sozinho e mostra pronto).

Escreva o `marca.md` na raiz com o modelo abaixo e passe o visual pro editor em `editor/src/vsl/marca.ts` (modelo: o `marca.ts` que o `scripts/nova.mjs` cria; fontes com `loadFont` do `@remotion/google-fonts/<Fonte>`, confira que a fonte existe em `editor/node_modules/@remotion/google-fonts/`). Então rode `node editor/scripts/fotos.mjs Marca 0` (ou `Marca169 0` no 16:9) e mostre a prévia: título, destaque, contraste, anotação, cores, cena escura e legenda. Ajuste até ela gostar.

Modelo do `marca.md`:

```markdown
# <Nome> (@<arroba>)

**Quem eu sou:** <uma frase>
**Formato:** <9:16 | 16:9 | os dois>
**Como eu trabalho:** <aprovo cada etapa | aprovo roteiro, gasto e vídeo final>

## O que eu vendo
- **<Produto>** · <preço> · <pra quem> · <link da página>

## Pra quem
<quem compra, o que dói, o que já tentou, como fala>

## Tom de voz
<3 a 5 linhas: como fala, palavras que usa, o que nunca diria>
> Exemplo real: "<trecho de um texto dela>"

## Visual
- **Clima:** <ex.: claro e acolhedor, editorial>
- **Cores:** fundo <#>, texto <#>, destaque <#>, marca-texto <#>, escuro <#>
- **Fontes:** texto <fonte>, contraste <fonte ou nenhuma>, anotação <fonte ou nenhuma>
- **Legenda:** <bloco | contorno>
- **Ambiente do avatar:** <onde ela "está">
- **Referências:** <arquivos em midia/referencias/ ou links>

## Gosto e notas
<o que ela disse que gosta ou não gosta de ver; cresce a cada VSL>
```

## 7. Fechar
Rode o diagnóstico: tudo ✓. Então explique em poucas linhas como seguir:
- **Fazer uma VSL:** dizer "quero fazer a VSL do <produto>" ou digitar `/vsl`. Se ela ainda não tem roteiro, vocês escrevem juntos.
- **O que custa e quando:** nada é gasto sem ela ver a conta e dizer "pode".
- **Onde fica o vídeo:** pasta `out/`.

Ofereça começar a primeira VSL agora mesmo.
