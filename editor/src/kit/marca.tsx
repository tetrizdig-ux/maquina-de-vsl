import React, { createContext, useContext } from "react";
import { loadFont as inter } from "@remotion/google-fonts/Inter";
import { loadFont as interMono } from "@remotion/google-fonts/JetBrainsMono";

// A marca de cada VSL (cores e fontes). Fica em src/vsl/<nome>/marca.ts, escrita a partir do marca.md da raiz,
// e chega nas peças do kit pelo <ComMarca>. O kit não tem identidade própria: o padrão abaixo é neutro de propósito.
export type Marca = {
  cores: {
    fundo: string; // fundo claro principal
    tinta: string; // texto sobre o fundo
    suave: string; // texto secundário
    linha: string; // bordas finas
    cartao: string; // cartões e painéis
    destaque: string; // cor de acento: a palavra falada, o número, o soco
    destaqueClaro: string;
    marcaTexto: string; // grifo atrás de palavra
    escuro: string; // fundo das cenas escuras (preço, virada)
    escuroTinta: string;
    brilhos?: string[]; // manchas de luz suaves no fundo (rgba); vazio = fundo liso
  };
  fontes: {
    texto: string; // corpo e títulos
    titulo?: string; // se o título usar outra fonte
    serifa?: string; // itálico de contraste
    mao?: string; // anotação à mão
    mono: string; // terminal, código
  };
  legenda: {
    estilo: "bloco" | "contorno"; // bloco = caixa clara atrás · contorno = letra com borda, sem caixa
    caixaAlta?: boolean;
  };
};

export const MARCA_PADRAO: Marca = {
  cores: {
    fundo: "#F2F2F0",
    tinta: "#161616",
    suave: "#5E5E5B",
    linha: "#D6D6D2",
    cartao: "#FFFFFF",
    destaque: "#2F6BFF",
    destaqueClaro: "#7FA2FF",
    marcaTexto: "#FFE36E",
    escuro: "#0B0B0D",
    escuroTinta: "#F4F4F2",
    brilhos: [],
  },
  fontes: {
    texto: inter("normal", { weights: ["400", "600", "800"], subsets: ["latin", "latin-ext"] }).fontFamily,
    mono: interMono("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] }).fontFamily,
  },
  legenda: { estilo: "bloco" },
};

const Contexto = createContext<Marca>(MARCA_PADRAO);
export const ComMarca: React.FC<{ marca: Marca; children: React.ReactNode }> = ({ marca, children }) => <Contexto.Provider value={marca}>{children}</Contexto.Provider>;
export const useMarca = () => useContext(Contexto);
