import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRANCO, CINZA_TEXTO, TEXTO } from "../marca";
import { Balao, Celular, Legenda, Notificacao, useEntrada } from "../pecas";

export const Agendar = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const b = [useEntrada(14), useEntrada(34), useEntrada(54), useEntrada(74)];
  const lembrete = useEntrada(Math.round(d * 0.62), 16);
  const sub = useEntrada(Math.round(d * 0.28));
  return (
    <AbsoluteFill style={{ background: BRANCO }}>
      <Legenda>Agende pelo<br />WhatsApp</Legenda>
      <div style={{ position: "absolute", left: 80, top: 390, fontFamily: TEXTO, fontSize: 46, color: CINZA_TEXTO, opacity: sub }}>
        ou venha direto na loja
      </div>
      <Celular estilo={{ top: 520 + Math.sin(f / 20) * 6 }}>
        <Balao meu e={b[0]}>Oi! Quero agendar uma revisão</Balao>
        <Balao e={b[1]}>Claro! Qual dia fica bom pra você?</Balao>
        <Balao meu e={b[2]}>Sexta de manhã</Balao>
        <Balao e={b[3]}>Agendado! ✅</Balao>
      </Celular>
      <Notificacao e={lembrete} top={1450} titulo="Lembrete" texto="Sua moto está agendada para amanhã" />
    </AbsoluteFill>
  );
};
