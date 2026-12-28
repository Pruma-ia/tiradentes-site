import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BRANCO, CHAO, VERMELHO } from "../marca";
import { Camera, Legenda, Moto, Particulas, Raios, Som, entre, useEntrada } from "../pecas";

export const Abertura = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const logo = useEntrada(2, 9);
  const xMoto = entre(f, 14, 46, -900, 270);
  const freou = f > 46;
  return (
    <AbsoluteFill style={{ background: BRANCO }}>
      <Camera d={d} socos={[46]}>
        <Raios cor={VERMELHO} opacidade={0.06} cy={420} />
        <Particulas />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1500, bottom: 0, background: CHAO }} />
        <div style={{ position: "absolute", left: -200, right: -200, top: 1600, height: 16, backgroundImage: `repeating-linear-gradient(90deg, ${BRANCO} 0 90px, transparent 90px 180px)`, transform: `translateX(${-(f < 46 ? f * 14 : 46 * 14) % 180}px)` }} />
        <Img src={staticFile("logo-mark.png")} style={{ position: "absolute", left: 375, top: 170, width: 330, transform: `scale(${logo}) rotate(${(1 - logo) * -25}deg)` }} />
        <Legenda texto="Sua moto na | Tiradentes: | *como* *funciona*" de={8} top={540} tamanho={100} alinhar="center" />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Moto x={xMoto} y={1395} escala={0.95} giro={xMoto * 0.9} velocidade={freou ? 0 : 1} fumaca={freou ? 0.6 : 0} />
        </svg>
      </Camera>
      <Som som="pop" em={2} volume={-12} />
      <Som som="whoosh" em={12} volume={-10} />
      <Som som="impacto" em={45} volume={-16} />
    </AbsoluteFill>
  );
};
