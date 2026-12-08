import { AbsoluteFill } from "remotion";
import { useFormato } from "./kit/formato";
import { Legenda } from "./kit/legenda";
import { useMarca } from "./kit/marca";
import { Cartao, Escuro, Fundo, Mao } from "./kit/pecas";

// Prévia da marca (composição "Marca"): o /comecar mostra esta foto pra pessoa aprovar o visual antes da primeira VSL.
const FALA = [
  { w: "Assim", s: 0, e: 0.3 },
  { w: "fica", s: 0.35, e: 0.6 },
  { w: "tua", s: 0.65, e: 0.9 },
  { w: "legenda.", s: 0.95, e: 2 },
];

export const PreviaMarca: React.FC = () => {
  const { cores, fontes } = useMarca();
  const { w, h, vertical } = useFormato();
  const cw = vertical ? w - 160 : w * 0.46;
  const titulo = { fontFamily: fontes.titulo ?? fontes.texto, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, color: cores.tinta };
  const nomes: [string, string][] = [["fundo", cores.fundo], ["texto", cores.tinta], ["destaque", cores.destaque], ["marca-texto", cores.marcaTexto], ["escuro", cores.escuro]];
  return (
    <AbsoluteFill>
      <Fundo>
        <Cartao x={80} y={vertical ? 200 : 110} w={cw} h={vertical ? 640 : 560} estilo={{ padding: 56 }}>
          <div style={{ ...titulo, fontSize: 78 }}>
            O título da tua VSL, com <span style={{ color: cores.destaque }}>uma palavra</span> em destaque.
          </div>
          {fontes.serifa && <div style={{ fontFamily: fontes.serifa, fontStyle: "italic", fontSize: 58, color: cores.suave, marginTop: 30 }}>e uma frase de contraste</div>}
          <div style={{ fontFamily: fontes.texto, fontSize: 36, color: cores.suave, marginTop: 30, lineHeight: 1.35 }}>
            Texto de apoio, do jeito que aparece num cartão ou numa lista de <span style={{ background: cores.marcaTexto, padding: "0 8px" }}>benefícios</span>.
          </div>
        </Cartao>
        <Mao t={1} ini={0} x={vertical ? 120 : w * 0.56} y={vertical ? 900 : 200} tam={70}>
          anotação à mão
        </Mao>
        <div style={{ position: "absolute", left: vertical ? 80 : w * 0.56, top: vertical ? 1030 : 340, display: "flex", gap: 18 }}>
          {nomes.map(([n, c]) => (
            <div key={n} style={{ textAlign: "center", fontFamily: fontes.mono, fontSize: 22, color: cores.suave }}>
              <div style={{ width: vertical ? 150 : 124, height: vertical ? 150 : 124, borderRadius: 28, background: c, border: `2px solid ${cores.linha}`, marginBottom: 10 }} />
              {n}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: vertical ? 80 : w * 0.56, top: vertical ? 1260 : 600, width: vertical ? w - 160 : w * 0.38, height: vertical ? 260 : 200, borderRadius: 40, overflow: "hidden" }}>
          <Escuro>
            <div style={{ ...titulo, color: cores.escuroTinta, fontSize: 64, padding: 50 }}>
              Cena escura: <span style={{ color: cores.destaque }}>R$ 147</span>
            </div>
          </Escuro>
        </div>
      </Fundo>
      <Legenda t={0.7} fala={FALA} y={vertical ? 1600 : h - 200} />
    </AbsoluteFill>
  );
};
