import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRANCO, TRACO } from "../marca";
import { Legenda, Moto, Oficina, Pessoa, entre, useEntrada } from "../pecas";

export const Chegada = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const xMoto = entre(f, 0, 40, -700, 90);
  const balao = useEntrada(40, 14);
  return (
    <AbsoluteFill>
      <Oficina />
      <Legenda>A gente<br />ouve você</Legenda>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Moto x={xMoto} y={1395} escala={0.78} giro={xMoto * 0.9} />
        <Pessoa x={680} y={1070} roupa="#2F5DA8" bone={null} pele="#E8B48F" mao="capacete" passo={f < 40 ? f / 3 : 0} />
        <Pessoa x={950} y={1070} mao="prancheta" virada={-1} sorriso={1.2} />
        {/* o que a moto está fazendo: balão com o barulho */}
        <g opacity={balao} transform={`translate(520 ${640 + (1 - balao) * 30})`}>
          <path d="M0 0 h300 a30 30 0 0 1 30 30 v120 a30 30 0 0 1 -30 30 h-150 l-40 50 l0 -50 h-110 a30 30 0 0 1 -30 -30 v-120 a30 30 0 0 1 30 -30 z" fill={BRANCO} stroke={TRACO} strokeWidth={7} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${60 + i * 80} 90 q 20 ${-40 + ((f + i * 6) % 20)} 40 0 t 40 0`} fill="none" stroke="#E02826" strokeWidth={9} strokeLinecap="round" />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
