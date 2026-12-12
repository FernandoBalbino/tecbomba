// 40 robozinhos diferentes: 10 cores × 4 formatos de cabeça (combinação única), com olhos, boca e acessório variados.
// Desenhados em SVG (nítidos em qualquer tamanho e iguais em todos os aparelhos).

const CORES = [
  ['#ff6b6b', '#c94848'], ['#ffa94d', '#d27c25'], ['#ffd43b', '#c9a10e'], ['#69db7c', '#37a84d'], ['#38d9a9', '#12a37c'],
  ['#4dabf7', '#2a7fc4'], ['#748ffc', '#4b62cf'], ['#b197fc', '#8467d4'], ['#f783ac', '#cc5582'], ['#b8c2cf', '#808b9a'],
];
type Caixa = { x: number; y: number; w: number; h: number; rx: number };
const CABECAS: Caixa[] = [
  { x: 18, y: 26, w: 64, h: 56, rx: 18 }, // quadrada
  { x: 18, y: 22, w: 64, h: 64, rx: 32 }, // redonda
  { x: 24, y: 18, w: 52, h: 68, rx: 24 }, // alta
  { x: 10, y: 32, w: 80, h: 48, rx: 22 }, // larga
];
const NEON = '#7cf5ff';

export function partesAvatar(i: number) {
  const n = ((i % 40) + 40) % 40;
  return { cor: n % 10, cabeca: Math.floor(n / 10) % 4, olhos: (n + Math.floor(n / 10)) % 5, boca: (n * 3 + 1) % 4, extra: (n * 7 + Math.floor(n / 10)) % 6 };
}

export function Avatar({ i, morto = false, className }: { i: number; morto?: boolean; className?: string }) {
  const p = partesAvatar(i);
  const [cor, escura] = CORES[p.cor];
  const c = CABECAS[p.cabeca];
  const cx = c.x + c.w / 2;
  // tela do rosto
  const tw = c.w * 0.74, th = Math.min(c.h * 0.6, 40);
  const tx = cx - tw / 2, ty = c.y + c.h * 0.5 - th / 2 + 2;
  const oy = ty + th * 0.42, ox = tw * 0.2, by = ty + th * 0.76;

  const olho = (x: number) => {
    if (morto) return <path key={x} d={`M${x - 4} ${oy - 4}l8 8m0 -8l-8 8`} stroke="#ff6b6b" strokeWidth="3" strokeLinecap="round" />;
    switch (p.olhos) {
      case 0: return <circle key={x} cx={x} cy={oy} r="4.6" fill={NEON} />;
      case 1: return <g key={x}><circle cx={x} cy={oy} r="6.4" fill="#fff" /><circle cx={x + 1} cy={oy + 1} r="3.2" fill="#10131c" /></g>;
      case 2: return <path key={x} d={`M${x - 5} ${oy + 2}q5 -8 10 0`} stroke={NEON} strokeWidth="3.2" fill="none" strokeLinecap="round" />;
      case 3: return <rect key={x} x={x - 4} y={oy - 4} width="8" height="8" rx="1.5" fill={NEON} />;
      default: return <rect key={x} x={x - 6} y={oy - 2.5} width="12" height="5" rx="2.5" fill={NEON} />;
    }
  };
  const boca = () => {
    if (morto) return <path d={`M${cx - 6} ${by}h12`} stroke="#ff6b6b" strokeWidth="3" strokeLinecap="round" />;
    switch (p.boca) {
      case 0: return <path d={`M${cx - 7} ${by - 2}q7 7 14 0`} stroke={NEON} strokeWidth="3" fill="none" strokeLinecap="round" />;
      case 1: return <path d={`M${cx - 6} ${by}h12`} stroke={NEON} strokeWidth="3" strokeLinecap="round" />;
      case 2: return <circle cx={cx} cy={by} r="3.4" fill={NEON} />;
      default: return <g fill={NEON}><rect x={cx - 8} y={by - 3} width="4" height="4" /><rect x={cx - 2} y={by} width="4" height="4" /><rect x={cx + 4} y={by - 3} width="4" height="4" /></g>;
    }
  };
  const extra = () => {
    const topo = c.y;
    switch (p.extra) {
      case 0: return <g><path d={`M${cx} ${topo}v-11`} stroke={escura} strokeWidth="3" /><circle cx={cx} cy={topo - 13} r="5" fill="#ffd43b" stroke={escura} strokeWidth="2" /></g>;
      case 1: return <g stroke={escura} strokeWidth="3" strokeLinecap="round"><path d={`M${cx - 10} ${topo + 2}l-6 -12`} /><path d={`M${cx + 10} ${topo + 2}l6 -12`} /><circle cx={cx - 16} cy={topo - 11} r="3.6" fill={cor} /><circle cx={cx + 16} cy={topo - 11} r="3.6" fill={cor} /></g>;
      case 2: return <g><path d={`M${c.x + 2} ${topo + c.h * 0.42}q${c.w / 2 - 2} ${-c.h * 0.9} ${c.w - 4} 0`} stroke="#2a2f3d" strokeWidth="5" fill="none" /><rect x={c.x - 6} y={topo + c.h * 0.32} width="10" height="20" rx="5" fill="#2a2f3d" /><rect x={c.x + c.w - 4} y={topo + c.h * 0.32} width="10" height="20" rx="5" fill="#2a2f3d" /></g>;
      case 3: return <g><path d={`M${c.x + 6} ${topo + 8}l4 -18l12 12z`} fill={escura} /><path d={`M${c.x + c.w - 6} ${topo + 8}l-4 -18l-12 12z`} fill={escura} /></g>;
      case 4: return <g><path d={`M${cx} ${topo}v-8`} stroke="#3fae55" strokeWidth="3" /><path d={`M${cx} ${topo - 7}c-10 -2 -12 -10 -10 -14c8 0 11 6 10 14z`} fill="#69db7c" /><path d={`M${cx} ${topo - 7}c9 -3 12 -9 10 -13c-7 0 -10 5 -10 13z`} fill="#8ce99a" /></g>;
      default: return <g><path d={`M${cx - 15} ${topo + 4}h30l-4 -9h-22z`} fill="#2a2f3d" /><path d={`M${cx - 3} ${topo - 5}l3 -8l3 8z`} fill="#ffd43b" /><circle cx={cx} cy={topo - 14} r="3" fill="#ffd43b" /></g>;
    }
  };

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <ellipse cx="50" cy="94" rx="26" ry="4" fill="rgba(0,0,0,.28)" />
      {extra()}
      <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={c.rx} fill={cor} />
      <rect x={c.x} y={c.y + c.h * 0.55} width={c.w} height={c.h * 0.45} rx={c.rx} fill={escura} opacity=".35" />
      <rect x={c.x + 5} y={c.y + 4} width={c.w * 0.42} height="6" rx="3" fill="#fff" opacity=".35" />
      <rect x={tx} y={ty} width={tw} height={th} rx={Math.min(12, th / 2.4)} fill="#141826" />
      {olho(cx - ox)}
      {olho(cx + ox)}
      {boca()}
    </svg>
  );
}
