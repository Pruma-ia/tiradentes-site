import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BRANCO, CINZA_TEXTO, TEXTO, VERMELHO } from "../marca";
import { Legenda, Moto, Oficina, Pessoa, Visto, useEntrada } from "../pecas";

// Moto em x=200: onde o visor mira em cada foto.
const FOTOS = [
  { nome: "Frente", x: 600, y: 1060, w: 260, h: 340 },
  { nome: "Painel e km", x: 505, y: 1030, w: 160, h: 110 },
  { nome: "Tanque", x: 360, y: 1095, w: 250, h: 170 },
  { nome: "Laterais", x: 30, y: 1020, w: 790, h: 490 },
  { nome: "Traseira", x: 40, y: 1150, w: 260, h: 320 },
];

export const Vistoria = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const passo = (d - 50) / FOTOS.length;
  const em = FOTOS.map((_, i) => Math.round(30 + i * passo));
  let i = em.findLastIndex((t) => f >= t - 14);
  if (i < 0) i = 0;
  const de = FOTOS[Math.max(0, i - 1)], para = FOTOS[i];
  const t = interpolate(f, [em[i] - 14, em[i] - 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m = (a: number, b: number) => a + (b - a) * t;
  const visor = { x: m(de.x, para.x), y: m(de.y, para.y), w: m(de.w, para.w), h: m(de.h, para.h) };
  const flash = Math.max(...em.map((p) => interpolate(f, [p, p + 2, p + 8], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const visorOp = interpolate(f, [12, 20, d - 20, d - 10], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sub = useEntrada(14);
  const chips = em.map((p) => useEntrada(p + 4, 14));
  return (
    <AbsoluteFill>
      <Oficina />
      <Legenda>Vistoria<br />com fotos</Legenda>
      <div style={{ position: "absolute", left: 80, top: 390, fontFamily: TEXTO, fontSize: 46, color: CINZA_TEXTO, opacity: sub }}>com você do lado</div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Pessoa x={110} y={1070} roupa="#2F5DA8" bone={null} pele="#E8B48F" mao="capacete" />
        <Moto x={200} y={1395} escala={0.95} />
        <Pessoa x={960} y={1330} mao="celular" passo={0} />
      </svg>
      <div style={{ position: "absolute", left: visor.x, top: visor.y, width: visor.w, height: visor.h, opacity: visorOp }}>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{
            position: "absolute", width: 46, height: 46, borderColor: VERMELHO, borderStyle: "solid", borderWidth: 0,
            left: k % 2 === 0 ? -6 : undefined, right: k % 2 === 1 ? -6 : undefined, top: k < 2 ? -6 : undefined, bottom: k >= 2 ? -6 : undefined,
            borderTopWidth: k < 2 ? 10 : 0, borderBottomWidth: k >= 2 ? 10 : 0, borderLeftWidth: k % 2 === 0 ? 10 : 0, borderRightWidth: k % 2 === 1 ? 10 : 0,
          }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1590, display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
        {FOTOS.map((p, k) => <Visto key={p.nome} e={chips[k]} texto={p.nome} />)}
      </div>
      <AbsoluteFill style={{ background: BRANCO, opacity: flash }} />
    </AbsoluteFill>
  );
};
