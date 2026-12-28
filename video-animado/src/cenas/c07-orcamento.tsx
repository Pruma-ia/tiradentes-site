import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BRANCO, TEXTO, TITULO, TRACO, VERMELHO, ZAP } from "../marca";
import { Balao, Camera, Celular, Confete, Legenda, Particulas, Som, useEntrada } from "../pecas";

export const Orcamento = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const cel = useEntrada(0, 14);
  const cartao = useEntrada(12, 13);
  const toque = Math.round(d * 0.5);
  const dedo = useEntrada(toque - 16, 16);
  const aperto = interpolate(f, [toque, toque + 4, toque + 10], [1, 0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const onda = interpolate(f, [toque, toque + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ok = useEntrada(toque + 6, 10);
  const resposta = useEntrada(toque + 14, 13);
  const aprovado = f >= toque + 3;
  return (
    <AbsoluteFill style={{ background: BRANCO }}>
      <Camera d={d} socos={[toque]}>
        <Particulas opacidade={0.07} />
        <Legenda texto="Você *aprova* | o orçamento" />
        <Celular e={cel}>
          <Balao e={cartao}>
            <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 36, marginBottom: 16 }}>Orçamento da sua moto</div>
            {[300, 240, 270].map((w, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 20, margin: "12px 0" }}>
                <div style={{ width: w, height: 18, borderRadius: 9, background: "#D5D5D5" }} />
                <div style={{ width: 70, height: 18, borderRadius: 9, background: "#D5D5D5" }} />
              </div>
            ))}
            <div style={{ position: "relative", marginTop: 22 }}>
              <div style={{
                background: aprovado ? ZAP : VERMELHO, color: BRANCO, borderRadius: 16, padding: "16px 0", textAlign: "center",
                fontFamily: TITULO, fontWeight: 800, fontSize: 36, transform: `scale(${aperto})`,
              }}>{aprovado ? "Aprovado ✓" : "Aprovar"}</div>
              {onda > 0 && onda < 1 && <div style={{ position: "absolute", left: "50%", top: "50%", width: 400 * onda, height: 400 * onda, borderRadius: "50%", border: `6px solid ${ZAP}`, transform: "translate(-50%,-50%)", opacity: 1 - onda }} />}
            </div>
          </Balao>
          <Balao meu e={resposta}>Pode fazer! 👍</Balao>
        </Celular>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: dedo * (1 - ok) }}>
          <g transform={`translate(${560 + (1 - dedo) * 200} ${1150 + (1 - dedo) * 300})`} stroke={TRACO} strokeWidth={7} strokeLinejoin="round">
            <path d="M0 0 q0 -24 22 -24 q22 0 22 24 v80 q40 -10 60 20 q10 40 -10 90 h-110 q-30 -40 -30 -80 q0 -30 22 -30 h24 z" fill="#E8B48F" />
          </g>
        </svg>
        <div style={{
          position: "absolute", left: 700, top: 1460, width: 220, height: 220, borderRadius: 110, background: ZAP, border: `8px solid ${TRACO}`,
          display: "grid", placeItems: "center", transform: `scale(${ok}) rotate(${(1 - ok) * -40}deg)`, fontSize: 120, color: BRANCO, fontFamily: TEXTO,
        }}>✓</div>
        <Confete x={810} y={1560} em={toque + 6} />
      </Camera>
      <Som som="whoosh" em={0} volume={-12} />
      <Som som="pop" em={12} volume={-16} />
      <Som som="bip" em={toque} volume={-20} />
      <Som som="impacto" em={toque + 6} volume={-20} />
      <Som som="pop" em={toque + 14} volume={-16} />
    </AbsoluteFill>
  );
};
