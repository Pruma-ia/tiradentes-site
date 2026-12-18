import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRANCO, PRETO, TITULO, TRACO, VERMELHO } from "../marca";
import { Moto, Oficina, Pessoa, entre } from "../pecas";

export const Enquanto = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const meio = Math.round(d * 0.42);
  const xCliente = entre(f, 6, meio + 10, 700, -250);
  const t1 = 1 - entre(f, meio - 6, meio + 4, 0, 1);
  const faixa = entre(f, meio - 8, meio + 10, -1300, 0);
  const t2 = entre(f, meio + 6, meio + 20, 0, 1);
  const ponteiro = f * 9;
  return (
    <AbsoluteFill>
      <Oficina />
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, opacity: t1, fontFamily: TITULO, fontWeight: 800, fontSize: 104, lineHeight: 1.02, color: PRETO, letterSpacing: "-0.03em" }}>
        Você segue<br />o seu dia
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Moto x={260} y={1395} escala={0.95} />
        <Pessoa x={xCliente} y={1070} roupa="#2F5DA8" bone={null} pele="#E8B48F" mao="capacete" virada={-1} passo={f / 3} />
        {/* relógio na parede: o tempo passando */}
        <g transform="translate(880 650)">
          <circle r={100} fill={BRANCO} stroke={TRACO} strokeWidth={10} />
          <line x1={0} y1={0} x2={0} y2={-70} stroke={TRACO} strokeWidth={10} strokeLinecap="round" transform={`rotate(${ponteiro})`} />
          <line x1={0} y1={0} x2={45} y2={0} stroke={VERMELHO} strokeWidth={12} strokeLinecap="round" transform={`rotate(${ponteiro / 12})`} />
          <circle r={12} fill={TRACO} />
        </g>
      </svg>
      {/* faixa vermelha que vira a cena */}
      <div style={{ position: "absolute", left: -100, width: 1280, top: 230, height: 360, background: VERMELHO, transform: `translateX(${faixa}px) rotate(-4deg)`, border: `8px solid ${TRACO}`, display: "grid", placeItems: "center" }}>
        <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 92, lineHeight: 1.04, color: BRANCO, textAlign: "center", letterSpacing: "-0.03em", opacity: t2 }}>
          Enquanto isso,<br />na oficina
        </div>
      </div>
    </AbsoluteFill>
  );
};
