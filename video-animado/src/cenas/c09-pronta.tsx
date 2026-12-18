import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Legenda, Moto, Notificacao, Oficina, entre, useEntrada } from "../pecas";

export const Pronta = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const aviso = useEntrada(Math.round(d * 0.35), 16);
  const brilho = entre(f, 4, 24, 0, 1) * (0.75 + 0.25 * Math.sin(f / 4));
  return (
    <AbsoluteFill>
      <Oficina />
      <Legenda>Moto pronta:<br /><span style={{ color: "#C81E1E" }}>aviso no WhatsApp</span></Legenda>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Moto x={270} y={1395} escala={0.95} brilho={brilho} />
      </svg>
      <Notificacao e={aviso} top={560} titulo="Tiradentes Moto Peças" texto="Sua moto está pronta! 🏍️" />
    </AbsoluteFill>
  );
};
