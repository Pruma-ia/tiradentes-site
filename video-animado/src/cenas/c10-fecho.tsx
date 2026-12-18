import { AbsoluteFill, Img, staticFile } from "remotion";
import { BRANCO, PRETO, TEXTO, TITULO, TRACO, VERMELHO } from "../marca";
import { useEntrada } from "../pecas";

export const Fecho = () => {
  const logo = useEntrada(0, 12);
  const t = useEntrada(10);
  const tel = useEntrada(20, 14);
  return (
    <AbsoluteFill style={{ background: VERMELHO, alignItems: "center" }}>
      <div style={{ marginTop: 360, width: 420, height: 420, borderRadius: 210, background: BRANCO, border: `10px solid ${TRACO}`, display: "grid", placeItems: "center", transform: `scale(${logo})` }}>
        <Img src={staticFile("logo-mark.png")} style={{ width: 300 }} />
      </div>
      <div style={{ marginTop: 60, textAlign: "center", fontFamily: TITULO, fontWeight: 800, color: BRANCO, opacity: t, transform: `translateY(${(1 - t) * 30}px)` }}>
        <div style={{ fontSize: 110, letterSpacing: "-0.03em", lineHeight: 1 }}>Tiradentes</div>
        <div style={{ fontSize: 50, letterSpacing: "0.3em", marginTop: 12 }}>MOTO PEÇAS</div>
      </div>
      <div style={{ marginTop: 110, textAlign: "center", transform: `scale(${tel})` }}>
        <div style={{ fontFamily: TEXTO, fontSize: 50, color: BRANCO }}>Agende pelo WhatsApp</div>
        <div style={{ marginTop: 22, background: PRETO, color: BRANCO, fontFamily: TITULO, fontWeight: 800, fontSize: 76, padding: "22px 50px", borderRadius: 60 }}>
          (31) 98324-7256
        </div>
      </div>
    </AbsoluteFill>
  );
};
