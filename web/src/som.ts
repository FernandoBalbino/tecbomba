// Sons sintetizados (Web Audio): nada para baixar. A TV toca tudo; o Chromebook do aluno só toca o aviso de "sua vez".
let ctx: AudioContext | null = null;
let ligado = true;

export function liberarSom() {
  ctx ??= new AudioContext();
  void ctx.resume();
}
export const somLigado = () => ligado;
export const alternarSom = () => (ligado = !ligado);

function tom(freq: number, dur: number, { tipo = 'sine' as OscillatorType, vol = 0.18, em = 0, ate = 0 } = {}) {
  if (!ctx || !ligado) return;
  const t = ctx.currentTime + em;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

let ruido: AudioBuffer | null = null;
function estrondo() {
  if (!ctx || !ligado) return;
  if (!ruido) {
    ruido = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  }
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = ruido;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(2400, t);
  f.frequency.exponentialRampToValueAtTime(90, t + 0.9);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
  tom(90, 0.7, { tipo: 'sine', vol: 0.5, ate: 35 });
}

export const som = {
  tique: (forte: boolean) => tom(forte ? 1500 : 1100, 0.04, { tipo: 'square', vol: forte ? 0.07 : 0.04 }),
  aceita: () => (tom(660, 0.12, { vol: 0.16 }), tom(990, 0.2, { vol: 0.16, em: 0.09 })),
  erro: () => tom(180, 0.22, { tipo: 'sawtooth', vol: 0.08, ate: 120 }),
  boom: estrondo,
  vez: () => (tom(880, 0.12, { vol: 0.12 }), tom(1320, 0.18, { vol: 0.1, em: 0.1 })),
  troca: () => [523, 659, 784].forEach((f, i) => tom(f, 0.16, { vol: 0.1, em: i * 0.08, tipo: 'triangle' })),
  inicio: () => [392, 523, 659, 784].forEach((f, i) => tom(f, 0.2, { vol: 0.12, em: i * 0.11, tipo: 'triangle' })),
  vitoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tom(f, 0.26, { vol: 0.14, em: i * 0.13, tipo: 'triangle' })),
};
