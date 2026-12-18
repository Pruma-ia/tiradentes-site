import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BRANCO, TEXTO, TITULO, TRACO, ZAP } from "../marca";
import { Balao, Celular, Legenda, useEntrada } from "../pecas";

export const Orcamento = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const cartao = useEntrada(10, 16);
  const toque = Math.round(d * 0.55);
  const dedo = useEntrada(toque - 18, 18);
  const aperto = interpolate(f, [toque, toque + 4, toque + 10], [1, 0.92, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ok = useEntrada(toque + 8, 14);
  const resposta = useEntrada(toque + 18);
  const aprovado = f >= toque + 4;
  return (
    <AbsoluteFill style={{ background: BRANCO }}>
      <Legenda>Você aprova<br />o orçamento</Legenda>
      <Celular estilo={{ top: 520 + Math.sin(f / 20) * 6 }}>
        <Balao e={cartao}>
          <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 36, marginBottom: 16 }}>Orçamento da sua moto</div>
          {[300, 240, 270].map((w, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 20, margin: "12px 0" }}>
              <div style={{ width: w, height: 18, borderRadius: 9, background: "#D5D5D5" }} />
              <div style={{ width: 70, height: 18, borderRadius: 9, background: "#D5D5D5" }} />
            </div>
          ))}
          <div style={{
            marginTop: 22, background: aprovado ? ZAP : "#E02826", color: BRANCO, borderRadius: 16, padding: "16px 0", textAlign: "center",
            fontFamily: TITULO, fontWeight: 800, fontSize: 36, transform: `scale(${aperto})`,
          }}>{aprovado ? "Aprovado ✓" : "Aprovar"}</div>
        </Balao>
        <Balao meu e={resposta}>Pode fazer! 👍</Balao>
      </Celular>
      {/* dedo que toca o botão */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: dedo * (1 - ok * 0.9) }}>
        <g transform={`translate(${560 + (1 - dedo) * 160} ${1180 + (1 - dedo) * 260})`} stroke={TRACO} strokeWidth={7} strokeLinejoin="round">
          <path d="M0 0 q0 -24 22 -24 q22 0 22 24 v80 q40 -10 60 20 q10 40 -10 90 h-110 q-30 -40 -30 -80 q0 -30 22 -30 h24 z" fill="#E8B48F" />
        </g>
      </svg>
      <div style={{
        position: "absolute", left: 680, top: 1440, width: 220, height: 220, borderRadius: 110, background: ZAP, border: `8px solid ${TRACO}`,
        display: "grid", placeItems: "center", transform: `scale(${ok}) rotate(${(1 - ok) * -30}deg)`, fontSize: 120, color: BRANCO, fontFamily: TEXTO,
      }}>✓</div>
    </AbsoluteFill>
  );
};
