import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BRANCO, PRETO, TEXTO, TITULO, TRACO, VERMELHO } from "../marca";
import { Camera, Particulas, Raios, Som, useEntrada } from "../pecas";

export const Fecho = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const logo = useEntrada(0, 9);
  const t = useEntrada(8);
  const tel = useEntrada(16, 10);
  const pulso = 1 + Math.max(0, Math.sin((f - 30) / 6)) * 0.03 * (f > 30 ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: VERMELHO, alignItems: "center" }}>
      <Camera d={d} ate={1.04} origem="50% 40%">
        <Raios cx={540} cy={570} opacidade={0.14} />
        <Particulas cor={BRANCO} opacidade={0.12} />
        <AbsoluteFill style={{ alignItems: "center" }}>
          <div style={{ marginTop: 360, width: 420, height: 420, borderRadius: 210, background: BRANCO, border: `10px solid ${TRACO}`, display: "grid", placeItems: "center", transform: `scale(${logo}) rotate(${(1 - logo) * 30}deg)` }}>
            <Img src={staticFile("logo-mark.png")} style={{ width: 300 }} />
          </div>
          <div style={{ marginTop: 60, textAlign: "center", fontFamily: TITULO, fontWeight: 800, color: BRANCO, opacity: t, transform: `translateY(${(1 - t) * 30}px)` }}>
            <div style={{ fontSize: 110, letterSpacing: "-0.03em", lineHeight: 1 }}>Tiradentes</div>
            <div style={{ fontSize: 50, letterSpacing: "0.3em", marginTop: 12 }}>MOTO PEÇAS</div>
          </div>
          <div style={{ marginTop: 100, textAlign: "center", transform: `scale(${tel * pulso})` }}>
            <div style={{ fontFamily: TEXTO, fontSize: 50, color: BRANCO }}>Agende pelo WhatsApp</div>
            <div style={{ marginTop: 22, background: PRETO, color: BRANCO, fontFamily: TITULO, fontWeight: 800, fontSize: 76, padding: "22px 50px", borderRadius: 60, border: `6px solid ${BRANCO}` }}>
              (31) 98324-7256
            </div>
          </div>
        </AbsoluteFill>
      </Camera>
      <Som som="impacto" em={2} volume={-14} />
      <Som som="pop" em={16} volume={-14} />
    </AbsoluteFill>
  );
};
