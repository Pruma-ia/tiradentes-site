import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRANCO, TITULO, TRACO, VERMELHO } from "../marca";
import { Camera, Legenda, Moto, Oficina, Pessoa, Som, Visto, entre, useEntrada } from "../pecas";

// Itens da revisão que o próprio site lista (src/_revisoes.json).
const ITENS = ["Óleo do motor", "Freios", "Filtro de ar", "Vela e bobina", "Cabos", "Rolamentos", "Suspensão", "Pneus"];

export const Conferencia = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const passo = (d - 24) / ITENS.length;
  const em = ITENS.map((_, i) => Math.round(8 + i * passo));
  const marcas = em.map((q) => useEntrada(q, 12));
  const sobe = entre(f, 0, 20, 90, 0);
  const progresso = entre(f, 8, d - 12, 0, 1);
  const chave = Math.sin(f / 3) * 18;
  return (
    <AbsoluteFill>
      <Camera d={d} ate={1.05}>
        <Oficina faixa={1000} objetos={false} />
        <Legenda texto="Conferência | item por *item*" />
        <div style={{ position: "absolute", left: 60, right: 60, top: 440, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {ITENS.map((t, i) => <Visto key={t} e={marcas[i]} texto={t} grande />)}
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 880, height: 40, background: BRANCO, border: `5px solid ${TRACO}`, borderRadius: 20, overflow: "hidden" }}>
          <div style={{ width: `${progresso * 100}%`, height: "100%", background: VERMELHO }} />
        </div>
        <div style={{ position: "absolute", right: 70, top: 830, fontFamily: TITULO, fontWeight: 800, fontSize: 40 }}>{Math.round(progresso * 100)}%</div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={40} y={1420 + sobe} width={720} height={44} rx={8} fill={VERMELHO} stroke={TRACO} strokeWidth={7} />
          <path d={`M200 ${1464 + sobe} L320 1600 M600 ${1464 + sobe} L480 1600`} stroke={TRACO} strokeWidth={14} strokeLinecap="round" />
          <Moto x={170} y={1315 + sobe} escala={0.9} />
          <Pessoa x={890} y={1120} mao="prancheta" virada={-1} escrevendo />
          <g transform={`translate(640 ${1200 + sobe}) rotate(${chave})`} stroke={TRACO} strokeWidth={6} fill="#BDBDBD">
            <path d="M0 0 L70 -70 a26 26 0 1 1 18 18 L18 88 Z" />
          </g>
          {[0, 1, 2].map((i) => {
            const t = ((f + i * 7) % 20) / 20;
            return <circle key={i} cx={700 + Math.cos(i * 2) * t * 60} cy={1150 + sobe - t * 50} r={6 * (1 - t)} fill="#FFC53D" />;
          })}
        </svg>
      </Camera>
      <Som som="whoosh" em={0} volume={-12} />
      {em.map((q) => <Som key={q} som="pop" em={q} volume={-17} />)}
    </AbsoluteFill>
  );
};
