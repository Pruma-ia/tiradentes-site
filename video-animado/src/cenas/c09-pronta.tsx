import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Legenda, Moto, Notificacao, Oficina, Pessoa, Som, entre, useEntrada } from "../pecas";

export const Pronta = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const avisoEm = Math.round(d * 0.3);
  const aviso = useEntrada(avisoEm, 12);
  const brilho = entre(f, 2, 16, 0, 1);
  const xCliente = entre(f, avisoEm + 6, avisoEm + 34, 1250, 930);
  return (
    <AbsoluteFill>
      <Camera d={d}>
        <Oficina />
        <Legenda texto="Moto *pronta*: | aviso no WhatsApp" />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Moto x={200} y={1395} escala={0.95} brilho={brilho} />
          <Pessoa x={xCliente} y={1070} roupa="#2F5DA8" bone={null} pele="#E8B48F" mao="joinha" virada={-1} sorriso={1.6} passo={f < avisoEm + 34 && f > avisoEm + 6 ? f / 3 : 0} />
        </svg>
        <Notificacao e={aviso} top={560} titulo="Tiradentes Moto Peças" texto="Sua moto está pronta! 🏍️" />
      </Camera>
      <Som som="whoosh" em={0} volume={-12} />
      <Som som="bip" em={avisoEm} volume={-18} />
      <Som som="pop" em={avisoEm + 2} volume={-14} />
    </AbsoluteFill>
  );
};
