import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TRACO, VERMELHO } from "../marca";
import { Legenda, Moto, Oficina, Pessoa, Visto, useEntrada } from "../pecas";

// Itens da revisão que o próprio site lista (src/_revisoes.json).
const ITENS = ["Óleo do motor", "Freios", "Filtro de ar", "Vela e bobina", "Cabos", "Rolamentos", "Suspensão", "Pneus"];

export const Conferencia = ({ d }: { d: number }) => {
  const f = useCurrentFrame();
  const passo = (d - 30) / ITENS.length;
  const marcas = ITENS.map((_, i) => useEntrada(Math.round(12 + i * passo), 14));
  const chave = Math.sin(f / 4) * 14;
  return (
    <AbsoluteFill>
      <Oficina faixa={1000} />
      <Legenda>Conferência<br />item por item</Legenda>
      <div style={{ position: "absolute", left: 60, right: 60, top: 450, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {ITENS.map((t, i) => <Visto key={t} e={marcas[i]} texto={t} grande />)}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* elevador vermelho */}
        <rect x={40} y={1420} width={720} height={44} rx={8} fill={VERMELHO} stroke={TRACO} strokeWidth={7} />
        <path d="M200 1464 L320 1560 M600 1464 L480 1560" stroke={TRACO} strokeWidth={14} strokeLinecap="round" />
        <Moto x={170} y={1315} escala={0.9} />
        <Pessoa x={890} y={1120} mao="prancheta" virada={-1} />
        <g transform={`translate(700 1250) rotate(${chave})`} stroke={TRACO} strokeWidth={6} fill="#BDBDBD">
          <path d="M0 0 L70 -70 a26 26 0 1 1 18 18 L18 88 Z" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
