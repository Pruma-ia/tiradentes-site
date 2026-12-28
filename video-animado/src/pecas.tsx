import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AZULEJO, BRANCO, CHAO, CINZA_TEXTO, PELE, PRETO, SAI_RAPIDO, TEXTO, TITULO, TRACO, VERMELHO, ZAP } from "./marca";

const preso = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 com mola, começando no quadro `de`. `amortecer` baixo = passa do ponto e volta. */
export const useEntrada = (de: number, amortecer = 200) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - de, fps, config: { damping: amortecer } });
};

/** Interpolação presa nas pontas, com a curva da casa. */
export const entre = (f: number, de: number, ate: number, a: number, b: number) =>
  interpolate(f, [de, ate], [a, b], { ...preso, easing: SAI_RAPIDO });

// ── som ────────────────────────────────────────────────────────────────────────
export type NomeSom = "whoosh" | "pop" | "impacto" | "bip";
const db = (v: number) => Math.pow(10, v / 20);
/** Efeito sonoro num quadro da cena (kit sintetizado da Pruma, sem licença de terceiro). */
export const Som = ({ som, em, volume = -14 }: { som: NomeSom; em: number; volume?: number }) => (
  <Sequence from={Math.max(0, Math.round(em))} durationInFrames={40} layout="none">
    <Audio src={staticFile(`sons/${som}.m4a`)} volume={db(volume)} />
  </Sequence>
);

// ── câmera e fundo ─────────────────────────────────────────────────────────────
/** Empurra a câmera devagar durante a cena e dá um "soco" de zoom nos quadros de `socos`. */
export const Camera = ({ d, children, de = 1, ate = 1.07, socos = [] as number[], origem = "50% 60%" }: {
  d: number; children: ReactNode; de?: number; ate?: number; socos?: number[]; origem?: string;
}) => {
  const f = useCurrentFrame();
  const base = interpolate(f, [0, d], [de, ate], preso);
  const soco = socos.reduce((s, q) => s + interpolate(f, [q, q + 3, q + 12], [0, 0.035, 0], preso), 0);
  const deriva = Math.sin(f / 40) * 6;
  return (
    <AbsoluteFill style={{ transform: `scale(${base + soco}) translateX(${deriva}px)`, transformOrigin: origem }}>
      {children}
    </AbsoluteFill>
  );
};

/** Triângulos do logo flutuando ao fundo, bem leves. */
export const Particulas = ({ cor = VERMELHO, opacidade = 0.1, n = 9 }: { cor?: string; opacidade?: number; n?: number }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }).map((_, i) => {
        const x = (i * 263 + 90) % 1080;
        const y = ((i * 397 + 200 - f * (1.2 + (i % 3) * 0.6)) % 2100 + 2100) % 2100 - 90;
        const s = 26 + (i % 4) * 14;
        return <path key={i} transform={`translate(${x} ${y}) rotate(${f * (i % 2 ? 1 : -1) + i * 40}) scale(${s / 30})`} d="M0 -30 L26 15 L-26 15 Z" fill={cor} opacity={opacidade} />;
      })}
    </svg>
  );
};

// ── texto ──────────────────────────────────────────────────────────────────────
/**
 * Frase da cena, entrando palavra por palavra. `|` quebra a linha; `*palavra*` sai em vermelho
 * com um traço que corre por baixo.
 */
export const Legenda = ({ texto, de = 3, top = 150, tamanho = 104, cor = PRETO, alinhar = "left", sub }: {
  texto: string; de?: number; top?: number; tamanho?: number; cor?: string; alinhar?: "left" | "center"; sub?: string;
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let k = 0;
  const linhas = texto.split("|").map((l) => l.trim().split(" "));
  const total = linhas.flat().length;
  const subE = spring({ frame: f - de - total * 3 - 4, fps, config: { damping: 200 } });
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top, textAlign: alinhar }}>
      {linhas.map((palavras, li) => (
        <div key={li} style={{ fontFamily: TITULO, fontWeight: 800, fontSize: tamanho, lineHeight: 1.04, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {palavras.map((p, pi) => {
            const i = k++;
            const destaque = p.startsWith("*");
            const limpo = p.replaceAll("*", "");
            const e = spring({ frame: f - de - i * 3, fps, config: { damping: 11, mass: 0.5 } });
            const traco = interpolate(f, [de + i * 3 + 8, de + i * 3 + 18], [0, 1], { ...preso, easing: SAI_RAPIDO });
            return (
              <span key={pi} style={{
                display: "inline-block", marginRight: "0.24em", color: destaque ? VERMELHO : cor, position: "relative",
                transform: `translateY(${(1 - e) * 60}px) scale(${0.6 + 0.4 * e})`, opacity: Math.min(1, e * 1.4), transformOrigin: "50% 100%",
              }}>
                {limpo}
                {destaque && <span style={{ position: "absolute", left: 0, bottom: "0.02em", height: "0.12em", width: `${traco * 100}%`, background: VERMELHO, borderRadius: 8, opacity: 0.35 }} />}
              </span>
            );
          })}
        </div>
      ))}
      {sub && (
        <div style={{ fontFamily: TEXTO, fontSize: 46, color: CINZA_TEXTO, marginTop: 18, opacity: subE, transform: `translateY(${(1 - subE) * 20}px)` }}>{sub}</div>
      )}
    </div>
  );
};

// ── cenário ────────────────────────────────────────────────────────────────────
const Ferramentas = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} stroke={TRACO} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <rect x={0} y={0} width={330} height={230} rx={14} fill="#F3F3F3" />
    {Array.from({ length: 6 }).map((_, i) => Array.from({ length: 9 }).map((__, j) => (
      <circle key={`${i}-${j}`} cx={22 + j * 36} cy={20 + i * 38} r={3} fill="#C9C9C9" stroke="none" />
    )))}
    <path d="M40 40 v120 M30 40 h20" />
    <path d="M90 40 v110 m-14 0 a14 14 0 1 0 28 0" fill="#BDBDBD" />
    <path d="M150 40 l0 130 m-12 -130 h24" stroke={VERMELHO} strokeWidth={10} />
    <rect x={190} y={40} width={30} height={90} rx={8} fill={VERMELHO} />
    <path d="M205 130 v60" strokeWidth={8} />
    <path d="M250 40 v100 l18 30 l18 -30 v-100" fill="#BDBDBD" />
  </g>
);

const Prateleira = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} stroke={TRACO} strokeWidth={6} strokeLinejoin="round">
    <path d="M0 130 h300 M0 260 h300" strokeWidth={10} />
    {[[10, 60, 70, "#F4E3C1"], [90, 40, 90, "#E9ECF2"], [190, 70, 60, "#F4E3C1"]].map(([bx, by, bw, c], i) => (
      <rect key={i} x={bx as number} y={by as number} width={bw as number} height={130 - (by as number)} rx={6} fill={c as string} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(${20 + i * 56} 175)`}>
        <rect x={0} y={0} width={40} height={85} rx={8} fill={i % 2 ? VERMELHO : PRETO} />
        <rect x={10} y={-14} width={20} height={16} rx={4} fill="#BDBDBD" />
      </g>
    ))}
  </g>
);

const Pneus = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} stroke={TRACO} strokeWidth={7}>
    {[0, 1, 2].map((i) => (
      <g key={i}><ellipse cx={0} cy={-i * 46} rx={78} ry={30} fill={PRETO} /><ellipse cx={0} cy={-i * 46 - 4} rx={36} ry={12} fill="#5A5A5A" /></g>
    ))}
  </g>
);

const Luminaria = ({ x, f }: { x: number; f: number }) => (
  <g transform={`translate(${x} 0) rotate(${Math.sin(f / 25 + x) * 2})`} stroke={TRACO} strokeWidth={6}>
    <path d="M0 440 v30" />
    <path d="M-60 520 Q0 450 60 520 Z" fill={PRETO} />
    <path d="M-120 525 L120 525 L180 760 L-180 760 Z" fill="#FFF6C2" opacity={0.18} stroke="none" />
  </g>
);

/** A oficina da Tiradentes: azulejo branco, faixa vermelha, painel de ferramentas, prateleira, pneus, luz. */
export const Oficina = ({ faixa = 930, chao = 1500, objetos = true }: { faixa?: number; chao?: number; objetos?: boolean }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BRANCO }}>
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(${AZULEJO} 3px, transparent 3px), linear-gradient(90deg, ${AZULEJO} 3px, transparent 3px)`,
        backgroundSize: "90px 90px",
      }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {objetos && (
          <>
            <Ferramentas x={60} y={600} />
            <Prateleira x={720} y={560} />
            <Luminaria x={540} f={f} />
          </>
        )}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: faixa, height: 70, background: VERMELHO }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: chao, bottom: 0, background: CHAO }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: chao, height: 14, background: "rgba(0,0,0,0.08)" }} />
      {objetos && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Pneus x={1010} y={1500} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

// ── moto e gente ───────────────────────────────────────────────────────────────
/** Moto de lado, plana. `giro` gira os raios; `fumaca` solta baforadas do escapamento; `brilho` acende estrelas. */
export const Moto = ({ x = 0, y = 0, escala = 1, giro = 0, brilho = 0, fumaca = 0, velocidade = 0 }: {
  x?: number; y?: number; escala?: number; giro?: number; brilho?: number; fumaca?: number; velocidade?: number;
}) => {
  const f = useCurrentFrame();
  const treme = velocidade > 0 ? Math.sin(f * 2.3) * 2 : 0;
  return (
    <g transform={`translate(${x} ${y + treme}) scale(${escala})`} stroke={TRACO} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
      {velocidade > 0 && (
        <g stroke={TRACO} strokeWidth={7} opacity={velocidade}>
          {[[-200, -250, 120], [-260, -160, 170], [-220, -60, 110]].map(([lx, ly, w], i) => (
            <line key={i} x1={lx - ((f * 9 + i * 40) % 60)} y1={ly} x2={lx + w - ((f * 9 + i * 40) % 60)} y2={ly} />
          ))}
        </g>
      )}
      {fumaca > 0 && [0, 1, 2].map((i) => {
        const t = ((f + i * 10) % 30) / 30;
        return <circle key={i} cx={-70 - t * 120} cy={10 - t * 60} r={14 + t * 30} fill="#D5D5D5" stroke="none" opacity={(1 - t) * fumaca} />;
      })}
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
      <path d="M215 -245 Q260 -268 320 -258" fill="none" stroke={BRANCO} strokeWidth={8} opacity={0.6} />
      <path d="M-40 -185 Q0 -220 180 -215 L170 -160 L-20 -150 Z" fill={PRETO} />
      <path d="M-120 -170 L-20 -195 L-10 -140 L-100 -135 Z" fill={VERMELHO} />
      <ellipse cx={445} cy={-260} rx={34} ry={44} fill="#FFE9A8" />
      <rect x={340} y={-320} width={80} height={46} rx={10} fill={PRETO} />
      <path d="M390 -330 L330 -350 M400 -325 L460 -355" fill="none" />
      <path d="M400 -100 Q490 -140 580 -90" fill="none" stroke={VERMELHO} strokeWidth={18} />
      {brilho > 0 && (
        <g fill="#FFF6C2" opacity={brilho}>
          {[[250, -320], [70, -260], [540, -340], [330, -40], [600, -180]].map(([bx, by], i) => (
            <path key={i} transform={`translate(${bx} ${by}) scale(${0.7 + 0.35 * Math.sin(f / 5 + i * 1.7)}) rotate(${f * 2})`}
              d="M0 -34 L9 -9 L34 0 L9 9 L0 34 L-9 9 L-34 0 L-9 -9 Z" strokeWidth={4} />
          ))}
        </g>
      )}
    </g>
  );
};

type Mao = "nada" | "celular" | "prancheta" | "capacete" | "joinha" | "aceno";

/** Pessoa plana, cabeça redonda e contorno grosso. Pisca, respira e anda. */
export const Pessoa = ({
  x, y, roupa = PRETO, bone = VERMELHO, pele = PELE[0], mao = "nada", passo = 0, virada = 1, sorriso = 1, escrevendo = false,
}: {
  x: number; y: number; roupa?: string; bone?: string | null; pele?: string; mao?: Mao; passo?: number; virada?: 1 | -1; sorriso?: number; escrevendo?: boolean;
}) => {
  const f = useCurrentFrame();
  const perna = Math.sin(passo) * 16;
  const sobe = passo ? Math.abs(Math.sin(passo)) * -8 : Math.sin(f / 18 + x) * 3;
  const pisca = (f + Math.round(x)) % 96 < 4 ? 0.15 : 1;
  const caneta = escrevendo ? Math.sin(f / 2) * 8 : 0;
  return (
    <g transform={`translate(${x} ${y + sobe}) scale(${virada} 1)`} stroke={TRACO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={0} cy={440 - sobe} rx={90} ry={14} fill="rgba(0,0,0,0.12)" stroke="none" />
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
          <path d={`M52 30 L${0 + caneta} 110`} fill="none" strokeWidth={12} />
          <path d={`M${-6 + caneta} 104 l-24 40`} stroke={VERMELHO} strokeWidth={8} />
        </g>
      )}
      {mao === "capacete" && (
        <g>
          <path d="M-52 30 L-90 140" fill="none" strokeWidth={12} />
          <path d="M-150 170 Q-150 100 -90 100 Q-30 100 -30 170 Z" fill={VERMELHO} />
          <path d="M-140 160 Q-120 130 -80 135 L-70 165 Z" fill="#9FD3FF" strokeWidth={5} />
        </g>
      )}
      {mao === "joinha" && (
        <g>
          <path d="M-52 30 L-110 -20" fill="none" strokeWidth={12} />
          <rect x={-140} y={-50} width={44} height={40} rx={12} fill={pele} />
          <path d="M-124 -50 v-34" strokeWidth={14} stroke={pele} />
          <path d="M-124 -50 v-34" fill="none" strokeWidth={5} />
        </g>
      )}
      {mao === "aceno" && (
        <path d={`M-52 30 L-100 -40 L${-110 + Math.sin(f / 3) * 22} -120`} fill="none" strokeWidth={12} />
      )}
      <circle cx={0} cy={-90} r={74} fill={pele} />
      {bone && <path d="M-72 -105 Q-57 -180 3 -170 Q68 -170 75 -100 Q43 -135 3 -130 Q-42 -130 -72 -105 Z" fill={bone} />}
      {!bone && <path d="M-74 -100 Q-60 -175 0 -168 Q62 -172 74 -100 Q40 -140 0 -138 Q-42 -140 -74 -100 Z" fill={TRACO} />}
      <ellipse cx={-27} cy={-80} rx={7} ry={7 * pisca} fill={TRACO} stroke="none" />
      <ellipse cx={18} cy={-80} rx={7} ry={7 * pisca} fill={TRACO} stroke="none" />
      <circle cx={-44} cy={-58} r={10} fill="#F28B82" opacity={0.5} stroke="none" />
      <circle cx={36} cy={-58} r={10} fill="#F28B82" opacity={0.5} stroke="none" />
      <path d={`M-27 -50 Q-5 ${-50 + 16 * sorriso} 18 -50`} fill="none" strokeWidth={6} />
    </g>
  );
};

// ── telas ──────────────────────────────────────────────────────────────────────
/** Celular de frente, entrando girado; tela em HTML. */
export const Celular = ({ children, estilo, titulo = "Tiradentes Moto Peças", e = 1 }: { children: ReactNode; estilo?: CSSProperties; titulo?: string; e?: number }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1800 }}>
      <div style={{
        position: "absolute", left: 250, top: 560, width: 580, height: 1080, background: PRETO, borderRadius: 70,
        border: `8px solid ${TRACO}`, boxShadow: "0 40px 0 rgba(0,0,0,0.10)", padding: 22,
        transform: `translateY(${(1 - e) * 700 + Math.sin(f / 20) * 8}px) rotateY(${(1 - e) * -35 + Math.sin(f / 30) * 4}deg) rotateZ(${(1 - e) * 8}deg)`,
        ...estilo,
      }}>
        <div style={{ width: "100%", height: "100%", background: "#ECE5DD", borderRadius: 50, overflow: "hidden", position: "relative" }}>
          <div style={{ background: "#075E54", color: BRANCO, padding: "54px 28px 22px", display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: BRANCO, display: "grid", placeItems: "center" }}>
              <div style={{ width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderBottom: `34px solid ${VERMELHO}` }} />
            </div>
            <div>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30 }}>{titulo}</div>
              <div style={{ fontFamily: TEXTO, fontSize: 22, opacity: 0.8 }}>online</div>
            </div>
          </div>
          <div style={{ padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>{children}</div>
        </div>
      </div>
    </div>
  );
};

/** Balão de conversa. `meu` = do cliente (direita, verde). */
export const Balao = ({ meu = false, children, e = 1 }: { meu?: boolean; children: ReactNode; e?: number }) => (
  <div style={{
    alignSelf: meu ? "flex-end" : "flex-start", maxWidth: "84%", background: meu ? "#DCF8C6" : BRANCO, borderRadius: 22,
    padding: "18px 24px", fontFamily: TEXTO, fontSize: 32, lineHeight: 1.3, color: "#111", boxShadow: "0 3px 0 rgba(0,0,0,0.08)",
    opacity: Math.min(1, e * 1.5), transform: `translateY(${(1 - e) * 30}px) scale(${0.7 + 0.3 * e})`, transformOrigin: meu ? "right bottom" : "left bottom",
    display: e <= 0.001 ? "none" : "block",
  }}>{children}</div>
);

/** "digitando…" da loja, visível entre `de` e `ate`. */
export const Digitando = ({ de, ate }: { de: number; ate: number }) => {
  const f = useCurrentFrame();
  if (f < de || f >= ate) return null;
  return (
    <div style={{ alignSelf: "flex-start", background: BRANCO, borderRadius: 22, padding: "20px 26px", display: "flex", gap: 10 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: "#9A9A9A", transform: `translateY(${Math.sin(f / 3 - i) * 5}px)` }} />
      ))}
    </div>
  );
};

/** Aviso que desce, como notificação do celular. */
export const Notificacao = ({ e, titulo, texto, top = 560 }: { e: number; titulo: string; texto: string; top?: number }) => (
  <div style={{
    position: "absolute", left: 80, right: 80, top: top + (1 - e) * -120, opacity: Math.min(1, e * 1.5), background: BRANCO, borderRadius: 34,
    border: `6px solid ${TRACO}`, padding: "26px 30px", display: "flex", gap: 24, alignItems: "center", boxShadow: "0 16px 0 rgba(0,0,0,0.12)",
    transform: `scale(${0.85 + 0.15 * e})`,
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

/** Estouro de confete a partir de (x, y), no quadro `em`. */
export const Confete = ({ x, y, em }: { x: number; y: number; em: number }) => {
  const f = useCurrentFrame();
  const t = f - em;
  if (t < 0 || t > 45) return null;
  const cores = [VERMELHO, "#FFC53D", ZAP, PRETO, "#9FD3FF"];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 26 }).map((_, i) => {
        const ang = (i / 26) * Math.PI * 2 + i;
        const v = 14 + (i % 5) * 4;
        const px = x + Math.cos(ang) * v * t;
        const py = y + Math.sin(ang) * v * t + 0.6 * t * t;
        return <rect key={i} x={px} y={py} width={18} height={10} fill={cores[i % 5]} transform={`rotate(${t * 20 + i * 30} ${px} ${py})`} opacity={1 - t / 45} />;
      })}
    </svg>
  );
};

/** Raios girando atrás de algo (fecho e abertura). */
export const Raios = ({ cor = BRANCO, opacidade = 0.12, cx = 540, cy = 760 }: { cor?: string; opacidade?: number; cx?: number; cy?: number }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${cx} ${cy}) rotate(${f * 0.6})`} opacity={opacidade}>
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d="M0 0 L-90 -1600 L90 -1600 Z" fill={cor} transform={`rotate(${(i * 360) / 14})`} />
        ))}
      </g>
    </svg>
  );
};
