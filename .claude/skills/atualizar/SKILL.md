---
name: atualizar
description: Atualiza a Máquina de VSL com uma versão nova baixada em zip, sem mexer na marca, nas VSLs, na voz, nas chaves, nos vídeos e nos aprendizados da pessoa. Use quando a pessoa digitar /atualizar, disser que baixou uma versão nova, ou mandar um zip novo da máquina.
---

# Atualizar a máquina

A versão instalada está no arquivo `VERSAO` da raiz. A nova vem num zip (`maquinadevsl-<versão>.zip`) que a pessoa baixa na área de membros.

1. **Achar o zip.** Procure na pasta Downloads (`~/Downloads` no Mac e Linux, `%USERPROFILE%\Downloads` no Windows) o `maquinadevsl-*.zip` mais recente. Se não achar, peça o caminho. Descompacte numa pasta temporária e leia o `VERSAO` de lá. Se não for mais nova que a instalada, avise e pare.
2. **Mostrar o que muda.** Resuma em poucas linhas as entradas do `NOVIDADES.md` do zip mais novas que a versão instalada.
3. **Proteger o que é da pessoa.** Nada disto é sobrescrito:
   - `.env`, `marca.md`, `midia/`, `out/`
   - `vsl/` (menos `vsl/exemplo/`, que vem do zip)
   - `editor/src/vsl/` (menos `editor/src/vsl/exemplo/` e `editor/src/vsl/index.ts`, que vêm do zip), incluindo o `editor/src/vsl/marca.ts`
   - `editor/public/vsl/`, `editor/node_modules/`
   - as skills do Remotion em `.claude/skills/remotion-*`
4. **Copiar o resto por cima**, excluindo os itens acima (`rsync -a --exclude` no Mac e Linux; `robocopy /E /XD /XF` no Windows). Antes, compare os arquivos que a pessoa também pode ter mudado:
   - **`aprendizados.md`:** fica o do zip, com a seção **Os teus** da pessoa colada no lugar da seção vazia do zip.
   - **`scripts/pronuncia.json`:** junte as palavras dos dois (as da pessoa ganham em caso de conflito).
   - **`editor/src/kit/`:** se a pessoa criou peça nova ou mudou uma peça, mostre a diferença e pergunte antes de sobrescrever. Peça nova dela que não existe no zip fica.
   - **Skills (`.claude/skills/vsl`, `comecar`, `atualizar`):** se ela mudou alguma, mostre a diferença e pergunte.
5. **Dependências.** Se o `editor/package-lock.json` mudou, rode `npm ci --prefix editor`.
6. **Conferir.** `node editor/node_modules/typescript/bin/tsc --noEmit -p editor` e `node scripts/diagnostico.mjs`. Se uma VSL dela quebrou por causa de mudança no kit, corrija a VSL.
7. **Fechar.** Diga a versão nova e as novidades principais. Se mudou alguma skill, peça pra pessoa sair e abrir o Claude Code de novo nesta pasta, pra carregar as skills novas.
