// Cria uma VSL nova: a pasta de texto (vsl/<nome>/) e a de edição (editor/src/vsl/<nome>/), já aparecendo no editor.
// Uso: node scripts/nova.mjs <nome> [--formato=16:9]     (nome em minúsculas, sem espaço: ex. mentoria-v1)
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EDITOR, RAIZ, lerFlags } from "./comum.mjs";

const nome = process.argv[2];
const { formato = "9:16" } = lerFlags(process.argv.slice(3));
if (!nome || !/^[a-z0-9][a-z0-9-]*$/.test(nome)) throw new Error("uso: node scripts/nova.mjs <nome> [--formato=16:9]   (minúsculas, números e hífen)");
if (["exemplo", "marca", "index"].includes(nome)) throw new Error(`"${nome}" é reservado, escolha outro nome`);
if (!["9:16", "16:9"].includes(formato)) throw new Error("--formato tem que ser 9:16 ou 16:9");

const texto = join(RAIZ, "vsl", nome);
const codigo = join(EDITOR, "src", "vsl", nome);
if (existsSync(codigo)) throw new Error(`já existe: editor/src/vsl/${nome}`);
mkdirSync(texto, { recursive: true });
mkdirSync(codigo, { recursive: true });
mkdirSync(join(EDITOR, "public", "vsl", nome), { recursive: true });

const escreve = (p, conteudo) => existsSync(p) || writeFileSync(p, conteudo);
escreve(
  join(texto, "oferta.md"),
  `# Verdade da oferta: ${nome}

Tudo que o roteiro promete tem que caber aqui. Nada de número, resultado ou depoimento que não exista.

- **Produto:**
- **Pra quem:**
- **O que a pessoa recebe:**
- **Preço e parcelamento:**
- **Garantia:**
- **Bônus:**
- **Urgência ou escassez real:** (se não tem, nenhuma)
- **Provas que existem de verdade:** (prints, números, depoimentos com nome, demonstração)
- **Link do botão:**
`,
);
escreve(join(texto, "roteiro.txt"), "");
escreve(join(texto, "avatar.json"), "[]\n");

// a marca em código (cores e fontes), escrita pelo /comecar a partir do marca.md; se ainda não existe, começa neutra
escreve(
  join(EDITOR, "src", "vsl", "marca.ts"),
  `// A tua marca em código: cores e fontes que as peças do kit usam. O Claude escreve a partir do marca.md da raiz.
// Uma VSL que quiser variar faz { ...marca, cores: { ...marca.cores, destaque: "#..." } } no index.tsx dela.
import { MARCA_PADRAO, type Marca } from "../kit/marca";

export const marca: Marca = { ...MARCA_PADRAO };
`,
);

writeFileSync(join(codigo, "palavras.json"), "[]\n");
writeFileSync(
  join(codigo, "index.tsx"),
  `import React from "react";
import { AbsoluteFill } from "remotion";
import type { VSL } from "../../kit/formato";
import { Legenda, Palavra, criarFala } from "../../kit/legenda";
import { ComMarca } from "../../kit/marca";
import { Mix, Sfx } from "../../kit/Mix";
import { Fundo } from "../../kit/pecas";
import { useT } from "../../kit/tempo";
import { marca } from "../marca";
import palavrasJson from "./palavras.json";

// VSL "${nome}". Roteiro: vsl/${nome}/roteiro.txt · beats: vsl/${nome}/beats.md · mídia: public/vsl/${nome}/
// Tudo no tempo da fala: em("palavra", n) e apos("palavra", segundo) dão o segundo exato de cada palavra.
export const fala = palavrasJson as Palavra[];
export const { em, apos } = criarFala(fala);
export const DIR = "vsl/${nome}";
const DURACAO = fala.length ? fala[fala.length - 1].e + 1.2 : 5;
const SOM: Sfx[] = [];

const Vsl: React.FC = () => {
  const t = useT();
  return (
    <ComMarca marca={marca}>
      <AbsoluteFill>
        <Fundo t={t} />
        {/* cenas: cada uma num <Sequence from={f(inicio)} durationInFrames={f(fim - inicio)}>, no tempo da fala */}
        <Legenda t={t} fala={fala} />
        {fala.length > 0 && <Mix voz={\`\${DIR}/voz.mp3\`} duracao={DURACAO} sfx={SOM} />}
      </AbsoluteFill>
    </ComMarca>
  );
};

export const composicao: VSL = { id: "${nome}", component: Vsl, duracao: DURACAO, formato: "${formato}" };
`,
);
console.log(`✓ VSL "${nome}" (${formato})
  texto:  vsl/${nome}/  (oferta.md, roteiro.txt, avatar.json)
  edição: editor/src/vsl/${nome}/index.tsx
  mídia:  editor/public/vsl/${nome}/`);
