import { Composition } from "remotion";
import { DIMENSOES } from "./kit/formato";
import { ComMarca } from "./kit/marca";
import { PreviaMarca } from "./PreviaMarca";
import { FPS } from "./kit/tempo";
import { Teste } from "./Teste";
import { MARCA, VSLS } from "./vsl";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Teste" component={Teste} durationInFrames={FPS * 2} fps={FPS} width={1080} height={1920} />
      <Composition id="Teste169" component={Teste} durationInFrames={FPS * 2} fps={FPS} width={1920} height={1080} />
      {MARCA && (
        <>
          <Composition id="Marca" component={() => <ComMarca marca={MARCA!}><PreviaMarca /></ComMarca>} durationInFrames={FPS} fps={FPS} width={1080} height={1920} />
          <Composition id="Marca169" component={() => <ComMarca marca={MARCA!}><PreviaMarca /></ComMarca>} durationInFrames={FPS} fps={FPS} width={1920} height={1080} />
        </>
      )}
      {VSLS.map((c) => (
        <Composition key={c.id} id={c.id} component={c.component} durationInFrames={Math.round(c.duracao * FPS)} fps={FPS} width={DIMENSOES[c.formato].w} height={DIMENSOES[c.formato].h} />
      ))}
    </>
  );
};
