import { AbsoluteFill } from "remotion";
import { useFormato } from "./kit/formato";
import { MARCA_PADRAO } from "./kit/marca";
import { Cartao, Fundo } from "./kit/pecas";

// Usado pelo /comecar e pelo diagnóstico: se esta foto sai, o editor está desenhando.
export const Teste: React.FC = () => {
  const { w, h } = useFormato();
  const cw = Math.min(w - 160, 860);
  return (
    <AbsoluteFill>
      <Fundo>
        <Cartao x={(w - cw) / 2} y={h / 2 - 180} w={cw} h={360} estilo={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: MARCA_PADRAO.fontes.texto, fontWeight: 800, fontSize: 96, letterSpacing: -3, color: MARCA_PADRAO.cores.tinta }}>
            MÁQUINA <span style={{ color: MARCA_PADRAO.cores.destaque }}>OK</span>
          </div>
        </Cartao>
      </Fundo>
    </AbsoluteFill>
  );
};
