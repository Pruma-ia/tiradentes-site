import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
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

// Ordem do roteiro aprovado (SPEC-2026-12-17-site-videos na plataforma). A cena dura o tempo
// da fala dela mais uma folga; a fala de cada cena está em public/narracao/cenaNN.m4a.
export const CENAS = [Abertura, Agendar, Chegada, Vistoria, Enquanto, Conferencia, Orcamento, Prazo, Pronta, Fecho];
export const ANTES = 4; // quadros de silêncio antes da fala
export const DEPOIS = 10; // quadros depois da fala
export const TRANSICAO = 10;

export type Props = { falas: number[] }; // duração de cada fala, em quadros

export const duracaoDaCena = (fala: number) => ANTES + fala + DEPOIS;

export const Jornada = ({ falas }: Props) => (
  <AbsoluteFill style={{ background: "#FFFFFF" }}>
    <TransitionSeries>
      {CENAS.flatMap((Cena, i) => {
        const d = duracaoDaCena(falas[i]);
        const n = String(i + 1).padStart(2, "0");
        const cena = (
          <TransitionSeries.Sequence key={`c${n}`} durationInFrames={d}>
            <Cena d={d} />
            <Sequence from={ANTES}>
              <Audio src={staticFile(`narracao/cena${n}.m4a`)} />
            </Sequence>
          </TransitionSeries.Sequence>
        );
        if (i === 0) return [cena];
        const timing = linearTiming({ durationInFrames: TRANSICAO });
        const transicao = i === 4 || i === 9
          ? <TransitionSeries.Transition key={`t${n}`} presentation={wipe({ direction: "from-left" })} timing={timing} />
          : <TransitionSeries.Transition key={`t${n}`} presentation={slide({ direction: "from-right" })} timing={timing} />;
        return [
          transicao,
          cena,
        ];
      })}
    </TransitionSeries>
  </AbsoluteFill>
);
