import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRANCO } from "../marca";
import { Balao, Camera, Celular, Digitando, Legenda, Notificacao, Particulas, Som, useEntrada } from "../pecas";

export const Agendar = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const cel = useEntrada(4, 14);
  const t = [16, 42, 60, 88];
  const b = t.map((q) => useEntrada(q, 13));
  const lembrete = Math.round(d * 0.66);
  const aviso = useEntrada(lembrete, 12);
  return (
    <AbsoluteFill style={{ background: BRANCO }}>
      <Camera d={d} ate={1.05}>
        <Particulas opacidade={0.07} />
        <Legenda texto="Agende pelo | *WhatsApp*" sub="ou venha direto na loja" />
        <Celular e={cel}>
          <Balao meu e={b[0]}>Oi! Quero agendar uma revisão</Balao>
          <Digitando de={26} ate={42} />
          <Balao e={b[1]}>Claro! Qual dia fica bom pra você?</Balao>
          <Balao meu e={b[2]}>Sexta de manhã</Balao>
          <Digitando de={70} ate={88} />
          <Balao e={b[3]}>Agendado! ✅</Balao>
        </Celular>
        <Notificacao e={aviso} top={1460} titulo="Lembrete" texto="Sua moto está agendada para amanhã" />
      </Camera>
      <Som som="whoosh" em={0} volume={-14} />
      {t.map((q) => <Som key={q} som="pop" em={q} volume={-16} />)}
      <Som som="bip" em={lembrete} volume={-20} />
    </AbsoluteFill>
  );
};
