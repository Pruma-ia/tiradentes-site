import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { CENAS, Jornada, TRANSICAO, duracaoDaCena, type Props } from "./Jornada";
import { FPS } from "./marca";

export const Root = () => (
  <Composition
    id="Jornada"
    component={Jornada}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={1}
    defaultProps={{ falas: CENAS.map(() => 90) } satisfies Props}
    calculateMetadata={async () => {
      const falas = await Promise.all(
        CENAS.map(async (_, i) => {
          const s = await getAudioDurationInSeconds(staticFile(`narracao/cena${String(i + 1).padStart(2, "0")}.m4a`));
          return Math.ceil(s * FPS);
        }),
      );
      const total = falas.reduce((t, f, i) => t + duracaoDaCena(f, i), 0) - TRANSICAO * (CENAS.length - 1);
      return { durationInFrames: total, props: { falas } };
    }}
  />
);
