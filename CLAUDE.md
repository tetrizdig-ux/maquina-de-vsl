# Máquina de VSL

VSL (vídeo de vendas) com a voz clonada e o avatar da própria pessoa, editada no Remotion pelo Claude: motion, imagem, B-roll, legenda e som. A pessoa escreve (ou escreve junto com você) o roteiro, revisa e aprova o gasto; você faz o resto.

**Primeiro acesso:** se não existe `marca.md` ou `.env` na raiz, a máquina ainda não foi configurada. Antes de qualquer outra coisa, ofereça rodar a skill `/comecar`.

- **Fazer, refazer ou ajustar uma VSL:** skill `/vsl` (visão, ordem de trabalho, roteiro em `roteiro.md`, manual em `tecnico.md`). Pedido de VSL, roteiro de vendas ou "muda essa cena" = começar por ela.
- **Versão nova (zip baixado):** skill `/atualizar`. A versão instalada está em `VERSAO`.
- **Algo quebrou:** `node scripts/diagnostico.mjs` e a seção "Problemas comuns" do `.claude/skills/vsl/tecnico.md`.

Leia sempre o `marca.md` (quem a pessoa é, o que vende, tom e visual dela) e o `aprendizados.md` (o que já custou caro descobrir) antes de fazer uma VSL.

## Regras

- **Gasto em API paga (fal, ElevenLabs): mostre a conta e espere o "pode" antes de rodar.** Uma linha: modelo × segundos × preço = total. Todo script que gasta tem `--custo`, que só mostra a conta.
- **Gere só o que vai ser usado.** O avatar só existe nas janelas em que aparece; teste de modelo novo com clipe de ~5s.
- **Nada inventado na venda.** Toda promessa do roteiro cabe no `vsl/<nome>/oferta.md`: sem número, resultado ou depoimento que não exista.
- **Sem molde.** Cada VSL nasce do roteiro e da marca da pessoa. O kit e o exemplo são caixa de ferramentas, não template.
- Nota da pessoa vira regra: gosto dela no `marca.md` ("Gosto e notas"), lição que serve pra qualquer VSL no `aprendizados.md` ("Os teus").
- Quem usa a máquina é vibecoder, não dev: costuma estar no app do Claude (aba Code) ou no VS Code, não no terminal. Fale simples, em português do Brasil, faça você mesmo o que der e só peça o que exige a mão da pessoa. Comando que pede senha: mostre e peça pra colar no botão Terminal do app.

## Técnico

- Roda em Mac, Windows e Linux. Scripts em Node, rodando da raiz (`node scripts/...`). No PowerShell, um comando por vez (sem `&&`) e variáveis com `$env:NOME="valor"`.
- Editor Remotion em `editor/` (render com `--gl=angle`; `GL=swangle` em computador sem placa de vídeo). Cada VSL em `editor/src/vsl/<nome>/`, achada sozinha pelo registro; a marca em `editor/src/vsl/marca.ts`.
- Recorte do fundo do avatar no computador (`scripts/recortar.py`, RobustVideoMatting via `uv`, grátis).
- `.env`: `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, `FAL_KEY`.
- `midia/` (gerado e baixado), `out/` (vídeos prontos), `marca.md`, `vsl/<nome>/` e `editor/src/vsl/<nome>/` são da pessoa e não vão pro git.
