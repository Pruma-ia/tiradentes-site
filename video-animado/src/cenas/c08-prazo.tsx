import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRANCO, CINZA_TEXTO, PRETO, TEXTO, TITULO, TRACO, VERMELHO } from "../marca";
import { Camera, Particulas, Som, useEntrada } from "../pecas";

const Relogio = ({ f }: { f: number }) => (
  <svg width={170} height={170} viewBox="-85 -85 170 170">
    <g stroke={TRACO} strokeWidth={8} strokeLinecap="round">
      {[0, 1, 2].map((i) => <line key={i} x1={-84} y1={-30 + i * 30} x2={-60 - ((f * 6 + i * 10) % 20)} y2={-30 + i * 30} strokeWidth={6} />)}
      <circle r={62} fill={BRANCO} />
      <line x1={0} y1={0} x2={0} y2={-42} transform={`rotate(${f * 24})`} />
      <line x1={0} y1={0} x2={28} y2={0} stroke={VERMELHO} strokeWidth={10} transform={`rotate(${f * 2})`} />
    </g>
  </svg>
);

const Calendario = ({ f, de }: { f: number; de: number }) => {
  const folha = Math.max(0, Math.min(3, Math.floor((f - de) / 8)));
  return (
    <svg width={170} height={170} viewBox="-85 -85 170 170">
      <g stroke={TRACO} strokeWidth={8} strokeLinejoin="round">
        <rect x={-62} y={-52} width={124} height={116} rx={12} fill={BRANCO} />
        <rect x={-62} y={-52} width={124} height={34} rx={8} fill={VERMELHO} />
        <path d="M-30 -68 v28 M30 -68 v28" strokeLinecap="round" />
        <text x={0} y={42} textAnchor="middle" fontSize={56} fontWeight={800} fill={PRETO} stroke="none" fontFamily="sans-serif">{12 + folha}</text>
      </g>
    </svg>
  );
};

const Cartao = ({ e, icone, titulo, prazo, itens }: { e: number; icone: React.ReactNode; titulo: string; prazo: string; itens: string[] }) => (
  <div style={{
    background: BRANCO, border: `7px solid ${TRACO}`, borderRadius: 34, padding: "70px 44px", boxShadow: "0 18px 0 rgba(0,0,0,0.12)",
    opacity: Math.min(1, e * 1.5), transform: `translateX(${(1 - e) * 600}px) rotate(${(1 - e) * 8}deg)`, display: "flex", gap: 28, alignItems: "center",
  }}>
    {icone}
    <div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, color: CINZA_TEXTO }}>{titulo}</div>
      <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 84, color: VERMELHO, lineHeight: 1.05, letterSpacing: "-0.02em" }}>{prazo}</div>
      <div style={{ fontFamily: TEXTO, fontSize: 38, color: PRETO, marginTop: 10 }}>{itens.join(" · ")}</div>
    </div>
  </div>
);

export const Prazo = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const b0 = Math.round(d * 0.47);
  const a = useEntrada(4, 13);
  const b = useEntrada(b0, 13);
  return (
    <AbsoluteFill style={{ background: "#F4F4F4" }}>
      <Camera d={d} ate={1.05}>
        <Particulas opacidade={0.08} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26, background: VERMELHO }} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 420, display: "flex", flexDirection: "column", gap: 80 }}>
          <Cartao e={a} icone={<Relogio f={f} />} titulo="Serviço rápido" prazo="No mesmo dia" itens={["Freio", "Embreagem", "Suspensão"]} />
          <Cartao e={b} icone={<Calendario f={f} de={b0} />} titulo="Serviço longo" prazo="Prazo combinado" itens={["Motor", "Parte elétrica"]} />
        </div>
      </Camera>
      <Som som="whoosh" em={0} volume={-12} />
      <Som som="whoosh" em={b0 - 4} volume={-12} />
    </AbsoluteFill>
  );
};
