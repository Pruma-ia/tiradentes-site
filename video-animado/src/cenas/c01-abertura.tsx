import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BRANCO, CHAO, PRETO, TITULO, VERMELHO } from "../marca";
import { Moto, entre, useEntrada } from "../pecas";

export const Abertura = () => {
  const f = useCurrentFrame();
  const logo = useEntrada(0, 12);
  const t1 = useEntrada(10);
  const t2 = useEntrada(20);
  const xMoto = entre(f, 18, 70, -800, 300);
  return (
    <AbsoluteFill style={{ background: BRANCO }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, bottom: 0, background: CHAO }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1590, height: 14, backgroundImage: `repeating-linear-gradient(90deg, ${BRANCO} 0 80px, transparent 80px 160px)`, transform: `translateX(${-f * 6}px)` }} />
      <Img src={staticFile("logo-mark.png")} style={{ position: "absolute", left: 390, top: 210, width: 300, transform: `scale(${logo})` }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 560, textAlign: "center", fontFamily: TITULO, fontWeight: 800, letterSpacing: "-0.03em" }}>
        <div style={{ fontSize: 96, lineHeight: 1.05, color: PRETO, opacity: t1, transform: `translateY(${(1 - t1) * 30}px)` }}>Sua moto na<br />Tiradentes:</div>
        <div style={{ fontSize: 118, lineHeight: 1.05, color: VERMELHO, marginTop: 14, opacity: t2, transform: `translateY(${(1 - t2) * 30}px)` }}>como funciona</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Moto x={xMoto} y={1395} escala={0.95} giro={xMoto * 0.9} />
      </svg>
    </AbsoluteFill>
  );
};
