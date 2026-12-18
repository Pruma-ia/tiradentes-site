import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AZULEJO, BRANCO, CHAO, CINZA_TEXTO, PELE, PRETO, SAI_RAPIDO, TEXTO, TITULO, TRACO, VERMELHO, ZAP } from "./marca";

const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 com mola, começando no quadro `de`. */
export const useEntrada = (de: number, amortecer = 200) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - de, fps, config: { damping: amortecer } });
};

/** Interpolação presa nas pontas, com a curva da casa. */
export const entre = (f: number, de: number, ate: number, a: number, b: number) =>
  interpolate(f, [de, ate], [a, b], { ...preso, easing: SAI_RAPIDO });

/** Frase escrita da cena, grande, no alto. */
export const Legenda = ({ etiqueta, children, cor = PRETO }: { etiqueta?: string; children: ReactNode; cor?: string }) => {
  const e = useEntrada(2);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 150, opacity: e, transform: `translateY(${(1 - e) * 40}px)` }}>
      {etiqueta && (
        <div style={{
          display: "inline-block", background: VERMELHO, color: BRANCO, fontFamily: TITULO, fontWeight: 800,
          fontSize: 32, letterSpacing: "0.14em", padding: "10px 22px", borderRadius: 10, marginBottom: 28,
        }}>{etiqueta}</div>
      )}
      <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 104, lineHeight: 1.02, color: cor, letterSpacing: "-0.03em" }}>
        {children}
      </div>
    </div>
  );
};

/** Parede de azulejo branco, faixa vermelha e chão: a oficina da Tiradentes. */
export const Oficina = ({ faixa = 930, chao = 1500 }: { faixa?: number; chao?: number }) => (
  <AbsoluteFill style={{ background: BRANCO }}>
    <AbsoluteFill style={{
      backgroundImage: `linear-gradient(${AZULEJO} 3px, transparent 3px), linear-gradient(90deg, ${AZULEJO} 3px, transparent 3px)`,
      backgroundSize: "90px 90px",
    }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: faixa, height: 70, background: VERMELHO }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: chao, bottom: 0, background: CHAO }} />
  </AbsoluteFill>
);

/** Moto de lado, plana. `giro` gira os raios das rodas (em graus). */
export const Moto = ({ x = 0, y = 0, escala = 1, giro = 0, brilho = 0 }: { x?: number; y?: number; escala?: number; giro?: number; brilho?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`} stroke={TRACO} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
    {[0, 490].map((cx) => (
      <g key={cx} transform={`translate(${cx} 0)`}>
        <circle cx={0} cy={0} r={105} fill={PRETO} />
        <circle cx={0} cy={0} r={58} fill="#8A8A8A" />
        <g transform={`rotate(${giro})`} stroke="#5A5A5A" strokeWidth={6}>
          <line x1={-56} y1={0} x2={56} y2={0} /><line x1={0} y1={-56} x2={0} y2={56} />
        </g>
        <circle cx={0} cy={0} r={16} fill={TRACO} />
      </g>
    ))}
    <path d="M0 0 L170 -130 L340 -110 L490 0" fill="none" />
    <path d="M490 0 L400 -250" fill="none" strokeWidth={14} />
    <rect x={170} y={-120} width={170} height={110} rx={18} fill="#BDBDBD" />
    <path d="M200 -90 h110 M200 -60 h110 M200 -35 h110" stroke="#7A7A7A" strokeWidth={6} />
    <path d="M260 -10 Q220 40 80 30 L-50 20" fill="none" stroke="#9A9A9A" strokeWidth={22} />
    <path d="M170 -230 Q220 -290 350 -270 L400 -230 Q390 -150 320 -140 L180 -150 Z" fill={VERMELHO} />
    <path d="M-40 -185 Q0 -220 180 -215 L170 -160 L-20 -150 Z" fill={PRETO} />
    <path d="M-120 -170 L-20 -195 L-10 -140 L-100 -135 Z" fill={VERMELHO} />
    <ellipse cx={445} cy={-260} rx={34} ry={44} fill="#FFE9A8" />
    <rect x={340} y={-320} width={80} height={46} rx={10} fill={PRETO} />
    <path d="M390 -330 L330 -350 M400 -325 L460 -355" fill="none" />
    <path d="M400 -100 Q490 -140 580 -90" fill="none" stroke={VERMELHO} strokeWidth={18} />
    {brilho > 0 && (
      <g stroke="none" fill="#FFF6C2" opacity={brilho}>
        {[[250, -300], [90, -250], [520, -330], [330, -40]].map(([bx, by], i) => (
          <path key={i} transform={`translate(${bx} ${by}) scale(${0.8 + 0.3 * Math.sin(i + brilho * 6)})`}
            d="M0 -34 L9 -9 L34 0 L9 9 L0 34 L-9 9 L-34 0 L-9 -9 Z" stroke={TRACO} strokeWidth={4} />
        ))}
      </g>
    )}
  </g>
);

type Mao = "nada" | "celular" | "prancheta" | "capacete";

/** Pessoa plana, cabeça redonda e contorno grosso (mesma família da amostra aprovada). */
export const Pessoa = ({
  x, y, roupa = PRETO, bone = VERMELHO, pele = PELE[0], mao = "nada", passo = 0, virada = 1, sorriso = 1,
}: {
  x: number; y: number; roupa?: string; bone?: string | null; pele?: string; mao?: Mao; passo?: number; virada?: 1 | -1; sorriso?: number;
}) => {
  const perna = Math.sin(passo) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${virada} 1)`} stroke={TRACO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M-27 230 L${-42 + perna} 430 M27 230 L${42 - perna} 430`} fill="none" strokeWidth={12} />
      <path d="M-62 0 Q0 -30 63 0 L73 240 L-72 240 Z" fill={roupa} />
      <path d="M-27 10 Q0 40 28 10" fill="none" stroke={roupa === PRETO ? VERMELHO : BRANCO} strokeWidth={6} />
      {mao === "celular" && (
        <g>
          <path d="M-52 30 L-107 0 L-137 -60" fill="none" strokeWidth={12} />
          <rect x={-172} y={-160} width={62} height={100} rx={12} fill="#2A2A2A" transform="rotate(-10 -141 -110)" />
          <rect x={-162} y={-148} width={42} height={70} rx={6} fill="#9FD3FF" stroke="none" transform="rotate(-10 -141 -110)" />
        </g>
      )}
      {mao === "prancheta" && (
        <g>
          <path d="M-52 30 L-100 110 L-60 130" fill="none" strokeWidth={12} />
          <rect x={-130} y={60} width={110} height={140} rx={10} fill="#F4E3C1" />
          <path d="M-110 95 h70 M-110 125 h70 M-110 155 h50" stroke="#9A8A6A" strokeWidth={6} />
        </g>
      )}
      {mao === "capacete" && (
        <g>
          <path d="M-52 30 L-90 140" fill="none" strokeWidth={12} />
          <path d="M-150 170 Q-150 100 -90 100 Q-30 100 -30 170 Z" fill={VERMELHO} />
          <path d="M-140 160 Q-120 130 -80 135 L-70 165 Z" fill="#9FD3FF" strokeWidth={5} />
        </g>
      )}
      <circle cx={0} cy={-90} r={74} fill={pele} />
      {bone && <path d="M-72 -105 Q-57 -180 3 -170 Q68 -170 75 -100 Q43 -135 3 -130 Q-42 -130 -72 -105 Z" fill={bone} />}
      {!bone && <path d="M-74 -100 Q-60 -175 0 -168 Q62 -172 74 -100 Q40 -140 0 -138 Q-42 -140 -74 -100 Z" fill={TRACO} />}
      <circle cx={-27} cy={-80} r={7} fill={TRACO} stroke="none" />
      <circle cx={18} cy={-80} r={7} fill={TRACO} stroke="none" />
      <path d={`M-27 -50 Q-5 ${-50 + 16 * sorriso} 18 -50`} fill="none" strokeWidth={6} />
    </g>
  );
};

/** Celular de frente, com tela em HTML. */
export const Celular = ({ children, estilo, titulo = "Tiradentes Moto Peças" }: { children: ReactNode; estilo?: CSSProperties; titulo?: string }) => (
  <div style={{
    position: "absolute", left: 250, top: 640, width: 580, height: 1080, background: PRETO, borderRadius: 70,
    border: `8px solid ${TRACO}`, boxShadow: "0 30px 0 rgba(0,0,0,0.12)", padding: 22, ...estilo,
  }}>
    <div style={{ width: "100%", height: "100%", background: "#ECE5DD", borderRadius: 50, overflow: "hidden", position: "relative" }}>
      <div style={{ background: "#075E54", color: BRANCO, padding: "54px 28px 22px", display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: BRANCO, display: "grid", placeItems: "center" }}>
          <div style={{ width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderBottom: `34px solid ${VERMELHO}` }} />
        </div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30 }}>{titulo}</div>
      </div>
      <div style={{ padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>{children}</div>
    </div>
  </div>
);

/** Balão de conversa. `meu` = do cliente (direita, verde). */
export const Balao = ({ meu = false, children, e = 1 }: { meu?: boolean; children: ReactNode; e?: number }) => (
  <div style={{
    alignSelf: meu ? "flex-end" : "flex-start", maxWidth: "82%", background: meu ? "#DCF8C6" : BRANCO, borderRadius: 22,
    padding: "18px 24px", fontFamily: TEXTO, fontSize: 32, lineHeight: 1.3, color: "#111", boxShadow: "0 3px 0 rgba(0,0,0,0.08)",
    opacity: e, transform: `translateY(${(1 - e) * 30}px) scale(${0.9 + 0.1 * e})`, transformOrigin: meu ? "right bottom" : "left bottom",
  }}>{children}</div>
);

/** Aviso que desce do topo da tela, como notificação do celular. */
export const Notificacao = ({ e, titulo, texto, top = 560 }: { e: number; titulo: string; texto: string; top?: number }) => (
  <div style={{
    position: "absolute", left: 90, right: 90, top: top + (1 - e) * -80, opacity: e, background: BRANCO, borderRadius: 34,
    border: `6px solid ${TRACO}`, padding: "26px 30px", display: "flex", gap: 24, alignItems: "center", boxShadow: "0 16px 0 rgba(0,0,0,0.12)",
  }}>
    <div style={{ width: 84, height: 84, borderRadius: 22, background: ZAP, flexShrink: 0, display: "grid", placeItems: "center" }}>
      <svg width={52} height={52} viewBox="0 0 52 52"><path d="M26 6a20 20 0 0 0-17 30l-3 10 10-3A20 20 0 1 0 26 6z" fill={BRANCO} /></svg>
    </div>
    <div>
      <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 34, color: PRETO }}>{titulo}</div>
      <div style={{ fontFamily: TEXTO, fontSize: 32, color: CINZA_TEXTO, marginTop: 4 }}>{texto}</div>
    </div>
  </div>
);

/** Selo com visto, para listas. */
export const Visto = ({ e, texto, grande = false }: { e: number; texto: string; grande?: boolean }) => (
  <div style={{
    transform: `scale(${e})`, opacity: e > 0.01 ? 1 : 0, background: BRANCO, border: `5px solid ${TRACO}`, borderRadius: 18,
    padding: grande ? "18px 26px" : "14px 20px", display: "flex", alignItems: "center", gap: 14, fontFamily: TITULO, fontWeight: 600,
    fontSize: grande ? 42 : 36, color: PRETO, boxShadow: "0 10px 0 rgba(0,0,0,0.12)",
  }}>
    <span style={{ width: 44, height: 44, borderRadius: 22, background: VERMELHO, color: BRANCO, display: "grid", placeItems: "center", fontSize: 28, flexShrink: 0 }}>✓</span>
    {texto}
  </div>
);
