import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BRANCO, TEXTO, TITULO, TRACO, VERMELHO } from "../marca";
import { Camera, Legenda, Moto, Oficina, Pessoa, Som, entre } from "../pecas";

// Moto em x=200: onde o visor mira em cada foto, e onde a foto pousa na tira de baixo.
const FOTOS = [
  { nome: "Frente", x: 600, y: 1060, w: 260, h: 340 },
  { nome: "Painel e km", x: 505, y: 1030, w: 160, h: 110 },
  { nome: "Tanque", x: 360, y: 1095, w: 250, h: 170 },
  { nome: "Laterais", x: 30, y: 1020, w: 790, h: 490 },
  { nome: "Traseira", x: 40, y: 1150, w: 260, h: 320 },
];

const Foto = ({ i, nome, em, f }: { i: number; nome: string; em: number; f: number }) => {
  const t = entre(f, em, em + 16, 0, 1);
  if (f < em) return null;
  const alvoX = 50 + i * 200, alvoY = 1610;
  const x = FOTOS[i].x + (alvoX - FOTOS[i].x) * t;
  const y = FOTOS[i].y + (alvoY - FOTOS[i].y) * t;
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: 180, background: BRANCO, border: `5px solid ${TRACO}`, borderRadius: 10, padding: 8,
      transform: `rotate(${(i % 2 ? 4 : -4) * t}deg) scale(${1.3 - 0.3 * t})`, boxShadow: "0 10px 0 rgba(0,0,0,0.12)",
    }}>
      <div style={{ height: 110, background: "#E9ECF2", borderRadius: 6, display: "grid", placeItems: "center", overflow: "hidden" }}>
        <svg width={150} height={100} viewBox="-150 -360 760 480"><Moto escala={1} /></svg>
      </div>
      <div style={{ fontFamily: TITULO, fontWeight: 800, fontSize: 24, textAlign: "center", marginTop: 6 }}>{nome}</div>
      <div style={{ position: "absolute", top: -14, right: -14, width: 40, height: 40, borderRadius: 20, background: VERMELHO, color: BRANCO, display: "grid", placeItems: "center", fontFamily: TEXTO, fontSize: 24, border: `4px solid ${TRACO}` }}>✓</div>
    </div>
  );
};

export const Vistoria = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const passo = (d - 46) / FOTOS.length;
  const em = FOTOS.map((_, i) => Math.round(24 + i * passo));
  let i = em.findLastIndex((t) => f >= t - 12);
  if (i < 0) i = 0;
  const de = FOTOS[Math.max(0, i - 1)], para = FOTOS[i];
  const t = interpolate(f, [em[i] - 12, em[i] - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m = (a: number, b: number) => a + (b - a) * t;
  const visor = { x: m(de.x, para.x), y: m(de.y, para.y), w: m(de.w, para.w), h: m(de.h, para.h) };
  const flash = Math.max(...em.map((p) => interpolate(f, [p, p + 2, p + 7], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const visorOp = interpolate(f, [10, 18, em[4] + 4, em[4] + 10], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Camera d={d} socos={em}>
        <Oficina />
        <Legenda texto="Vistoria | com *fotos*" sub="com você do lado" />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Pessoa x={110} y={1070} roupa="#2F5DA8" bone={null} pele="#E8B48F" mao="capacete" />
          <Moto x={200} y={1395} escala={0.95} />
          <Pessoa x={960} y={1330} mao="celular" />
        </svg>
        <div style={{ position: "absolute", left: visor.x, top: visor.y, width: visor.w, height: visor.h, opacity: visorOp }}>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={{
              position: "absolute", width: 46, height: 46, borderColor: VERMELHO, borderStyle: "solid", borderWidth: 0,
              left: k % 2 === 0 ? -6 : undefined, right: k % 2 === 1 ? -6 : undefined, top: k < 2 ? -6 : undefined, bottom: k >= 2 ? -6 : undefined,
              borderTopWidth: k < 2 ? 10 : 0, borderBottomWidth: k >= 2 ? 10 : 0, borderLeftWidth: k % 2 === 0 ? 10 : 0, borderRightWidth: k % 2 === 1 ? 10 : 0,
            }} />
          ))}
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 16, height: 16, borderRadius: 8, background: VERMELHO, transform: "translate(-50%,-50%)" }} />
        </div>
        {FOTOS.map((p, k) => <Foto key={p.nome} i={k} nome={p.nome} em={em[k]} f={f} />)}
      </Camera>
      <AbsoluteFill style={{ background: BRANCO, opacity: flash }} />
      <Som som="whoosh" em={0} volume={-12} />
      {em.map((q) => <Som key={q} som="bip" em={q} volume={-22} />)}
      {em.map((q) => <Som key={`p${q}`} som="pop" em={q + 14} volume={-18} />)}
    </AbsoluteFill>
  );
};
