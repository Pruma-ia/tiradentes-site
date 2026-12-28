import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { BRANCO, TITULO, TRACO, VERMELHO } from "../marca";
import { Camera, Legenda, Moto, Oficina, Pessoa, Som, entre } from "../pecas";

export const Enquanto = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const meio = Math.round(d * 0.45);
  const xCliente = entre(f, 4, meio + 6, 650, -260);
  const sai = 1 - entre(f, meio - 6, meio + 2, 0, 1);
  const faixa = entre(f, meio - 6, meio + 8, -1400, 0);
  const t2 = entre(f, meio + 6, meio + 18, 0, 1);
  const ponteiro = f * 14;
  const ceu = interpolateColors(f, [0, d], ["#BFE3FF", "#FFD8A8"]);
  return (
    <AbsoluteFill>
      <Camera d={d} socos={[meio]}>
        <Oficina objetos={false} />
        {/* janela com o dia passando */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(560 560)" stroke={TRACO} strokeWidth={8}>
            <rect x={0} y={0} width={420} height={300} rx={16} fill={ceu} />
            <circle cx={60 + (f / d) * 300} cy={220 - Math.sin((f / d) * Math.PI) * 160} r={38} fill="#FFC53D" />
            <path d="M210 0 v300 M0 150 h420" strokeWidth={8} />
          </g>
          <g transform="translate(200 700)">
            <circle r={110} fill={BRANCO} stroke={TRACO} strokeWidth={10} />
            {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-92} x2={0} y2={-78} stroke={TRACO} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
            <line x1={0} y1={0} x2={0} y2={-75} stroke={TRACO} strokeWidth={9} strokeLinecap="round" transform={`rotate(${ponteiro})`} />
            <line x1={0} y1={0} x2={48} y2={0} stroke={VERMELHO} strokeWidth={12} strokeLinecap="round" transform={`rotate(${ponteiro / 12})`} />
            <circle r={12} fill={TRACO} />
          </g>
          <Moto x={300} y={1395} escala={0.9} />
          <Pessoa x={xCliente} y={1070} roupa="#2F5DA8" bone={null} pele="#E8B48F" mao="aceno" virada={-1} passo={f / 3} />
        </svg>
        <div style={{ opacity: sai }}><Legenda texto="Você segue | o seu *dia*" /></div>
        <div style={{ position: "absolute", left: -140, width: 1360, top: 170, height: 340, background: VERMELHO, transform: `translateX(${faixa}px) rotate(-4deg)`, border: `8px solid ${TRACO}`, display: "grid", placeItems: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 92, lineHeight: 1.04, color: BRANCO, textAlign: "center", letterSpacing: "-0.03em", opacity: t2, transform: `scale(${0.8 + 0.2 * t2})` }}>
            Enquanto isso,<br />na oficina
          </div>
        </div>
      </Camera>
      <Som som="whoosh" em={0} volume={-12} />
      <Som som="whoosh" em={meio - 8} volume={-9} />
      <Som som="impacto" em={meio + 6} volume={-18} />
    </AbsoluteFill>
  );
};
