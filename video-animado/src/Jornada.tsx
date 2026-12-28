import type { ReactElement } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { iris } from "@remotion/transitions/iris";
import { pushCut } from "@remotion/transitions/push-cut";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { Abertura } from "./cenas/c01-abertura";
import { Agendar } from "./cenas/c02-agendar";
import { Chegada } from "./cenas/c03-chegada";
import { Vistoria } from "./cenas/c04-vistoria";
import { Enquanto } from "./cenas/c05-enquanto";
import { Conferencia } from "./cenas/c06-conferencia";
import { Orcamento } from "./cenas/c07-orcamento";
import { Prazo } from "./cenas/c08-prazo";
import { Pronta } from "./cenas/c09-pronta";
import { Fecho } from "./cenas/c10-fecho";
import { VERMELHO } from "./marca";

// Ordem do roteiro (SPEC-2026-12-17-site-videos na plataforma). A cena dura o tempo da fala dela
// mais uma folga curta; a fala de cada cena está em public/narracao/cenaNN.m4a.
export const CENAS = [Abertura, Agendar, Chegada, Vistoria, Enquanto, Conferencia, Orcamento, Prazo, Pronta, Fecho];
export const ANTES = 3; // quadros antes da fala
export const DEPOIS = 8; // quadros depois da fala
export const TRANSICAO = 12;

export type Props = { falas: number[] }; // duração de cada fala, em quadros

export const duracaoDaCena = (fala: number, i: number) => ANTES + fala + DEPOIS + (i === CENAS.length - 1 ? 24 : 0);

const W = 1080, H = 1920;
const timing = springTiming({ config: { damping: 200 }, durationInFrames: TRANSICAO });
// Uma transição diferente em cada emenda, para o vídeo não repetir o mesmo gesto.
const TRANSICOES: ((k: string) => ReactElement)[] = [
  (k) => <TransitionSeries.Transition key={k} presentation={pushCut({ flashColor: "#FFFFFF", flashOpacity: 0.7 })} timing={timing} />,
  (k) => <TransitionSeries.Transition key={k} presentation={iris({ width: W, height: H })} timing={timing} />,
  (k) => <TransitionSeries.Transition key={k} presentation={slide({ direction: "from-right" })} timing={timing} />,
  (k) => <TransitionSeries.Transition key={k} presentation={wipe({ direction: "from-top-left" })} timing={timing} />,
  (k) => <TransitionSeries.Transition key={k} presentation={slide({ direction: "from-bottom" })} timing={timing} />,
  (k) => <TransitionSeries.Transition key={k} presentation={clockWipe({ width: W, height: H })} timing={timing} />,
  (k) => <TransitionSeries.Transition key={k} presentation={pushCut({ flashColor: VERMELHO, flashOpacity: 0.5 })} timing={timing} />,
  (k) => <TransitionSeries.Transition key={k} presentation={slide({ direction: "from-left" })} timing={timing} />,
  (k) => <TransitionSeries.Transition key={k} presentation={iris({ width: W, height: H })} timing={timing} />,
];

export const Jornada = ({ falas }: Props) => {
  const total = falas.reduce((t, f, i) => t + duracaoDaCena(f, i), 0) - TRANSICAO * (CENAS.length - 1);
  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      <TransitionSeries>
        {CENAS.flatMap((Cena, i) => {
          const d = duracaoDaCena(falas[i], i);
          const n = String(i + 1).padStart(2, "0");
          const cena = (
            <TransitionSeries.Sequence key={`c${n}`} durationInFrames={d}>
              <Cena d={d} />
              <Sequence from={ANTES} layout="none">
                <Audio src={staticFile(`narracao/cena${n}.m4a`)} />
              </Sequence>
            </TransitionSeries.Sequence>
          );
          return i === 0 ? [cena] : [TRANSICOES[i - 1](`t${n}`), cena];
        })}
      </TransitionSeries>
      {/* trilha sintetizada (kit da Pruma, sem licença de terceiro), baixa sob a voz */}
      <Audio
        src={staticFile("trilha.m4a")}
        loop
        volume={(f) => interpolate(f, [0, 12, total - 40, total], [0, 0.16, 0.16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </AbsoluteFill>
  );
};
