import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRANCO, TRACO, VERMELHO } from "../marca";
import { Camera, Legenda, Moto, Oficina, Pessoa, Som, entre, useEntrada } from "../pecas";

export const Chegada = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const xMoto = entre(f, 0, 34, -800, 60);
  const balao = useEntrada(36, 11);
  const icones = [useEntrada(44, 10), useEntrada(52, 10), useEntrada(60, 10)];
  return (
    <AbsoluteFill>
      <Camera d={d} socos={[34]}>
        <Oficina />
        <Legenda texto="A gente | *ouve* *você*" />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Moto x={xMoto} y={1395} escala={0.76} giro={xMoto * 0.9} fumaca={f < 50 ? 0.7 : 0} velocidade={f < 34 ? 0.8 : 0} />
          <Pessoa x={650} y={1070} roupa="#2F5DA8" bone={null} pele="#E8B48F" mao="capacete" passo={f < 34 ? f / 3 : 0} />
          <Pessoa x={920} y={1070} mao="prancheta" virada={-1} sorriso={1.2} escrevendo={f > 60} />
          <g opacity={Math.min(1, balao * 1.4)} transform={`translate(470 ${610 + (1 - balao) * 40}) scale(${0.6 + 0.4 * balao})`}>
            <path d="M0 0 h340 a30 30 0 0 1 30 30 v130 a30 30 0 0 1 -30 30 h-150 l-40 50 l0 -50 h-150 a30 30 0 0 1 -30 -30 v-130 a30 30 0 0 1 30 -30 z" fill={BRANCO} stroke={TRACO} strokeWidth={7} />
            <g transform={`translate(70 95) scale(${icones[0]})`}>
              {[0, 1].map((i) => <path key={i} d={`M${-30 + i * 22} -30 q 18 30 0 60`} fill="none" stroke={VERMELHO} strokeWidth={8} strokeLinecap="round" />)}
            </g>
            <g transform={`translate(185 95) scale(${icones[1]}) rotate(${Math.sin(f / 3) * 10})`} stroke={TRACO} strokeWidth={6} fill="#BDBDBD">
              <path d="M-40 30 L20 -30 a20 20 0 1 1 14 14 L-26 44 Z" />
            </g>
            <text x={300} y={125} textAnchor="middle" fontSize={96} fontWeight={800} fill={VERMELHO} stroke="none" transform={`translate(300 95) scale(${icones[2]}) translate(-300 -95)`}>?</text>
          </g>
        </svg>
      </Camera>
      <Som som="whoosh" em={0} volume={-12} />
      <Som som="impacto" em={33} volume={-22} />
      {[36, 44, 52, 60].map((q) => <Som key={q} som="pop" em={q} volume={-18} />)}
    </AbsoluteFill>
  );
};
