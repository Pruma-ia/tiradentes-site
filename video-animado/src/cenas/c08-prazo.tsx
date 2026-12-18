import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRANCO, CINZA_TEXTO, PRETO, TEXTO, TITULO, TRACO, VERMELHO } from "../marca";
import { useEntrada } from "../pecas";

const Icone = ({ tipo, giro }: { tipo: "relogio" | "calendario"; giro: number }) => (
  <svg width={150} height={150} viewBox="-75 -75 150 150">
    {tipo === "relogio" ? (
      <g stroke={TRACO} strokeWidth={8} strokeLinecap="round">
        <circle r={62} fill={BRANCO} />
        <line x1={0} y1={0} x2={0} y2={-42} transform={`rotate(${giro})`} />
        <line x1={0} y1={0} x2={28} y2={0} stroke={VERMELHO} strokeWidth={10} />
      </g>
    ) : (
      <g stroke={TRACO} strokeWidth={8} strokeLinejoin="round">
        <rect x={-60} y={-50} width={120} height={110} rx={12} fill={BRANCO} />
        <rect x={-60} y={-50} width={120} height={32} rx={8} fill={VERMELHO} />
        <path d="M-30 -66 v26 M30 -66 v26" strokeLinecap="round" />
        <path d="M-32 10 l20 20 l40 -40" fill="none" stroke={VERMELHO} strokeWidth={10} strokeLinecap="round" />
      </g>
    )}
  </svg>
);

const Cartao = ({ e, icone, titulo, prazo, itens, giro }: { e: number; icone: "relogio" | "calendario"; titulo: string; prazo: string; itens: string[]; giro: number }) => (
  <div style={{
    background: BRANCO, border: `7px solid ${TRACO}`, borderRadius: 34, padding: "48px 44px", boxShadow: "0 16px 0 rgba(0,0,0,0.12)",
    opacity: e, transform: `translateY(${(1 - e) * 80}px)`, display: "flex", gap: 30, alignItems: "center",
  }}>
    <Icone tipo={icone} giro={giro} />
    <div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, color: CINZA_TEXTO }}>{titulo}</div>
      <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 78, color: VERMELHO, lineHeight: 1.05, letterSpacing: "-0.02em" }}>{prazo}</div>
      <div style={{ fontFamily: TEXTO, fontSize: 38, color: PRETO, marginTop: 10 }}>{itens.join(" · ")}</div>
    </div>
  </div>
);

export const Prazo = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const a = useEntrada(4, 16);
  const b = useEntrada(Math.round(d * 0.45), 16);
  return (
    <AbsoluteFill style={{ background: "#F4F4F4" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, background: VERMELHO }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 560, display: "flex", flexDirection: "column", gap: 70 }}>
        <Cartao e={a} icone="relogio" titulo="Serviço rápido" prazo="No mesmo dia" itens={["Freio", "Embreagem", "Suspensão"]} giro={f * 12} />
        <Cartao e={b} icone="calendario" titulo="Serviço longo" prazo="Prazo combinado" itens={["Motor", "Parte elétrica"]} giro={0} />
      </div>
    </AbsoluteFill>
  );
};
