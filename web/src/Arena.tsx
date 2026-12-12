// A roda: avatares em volta, bomba viva no meio com o anel do tempo, a seta apontando para quem está com a bomba,
// a sílaba da vez e o que o aluno da vez está digitando (em destaque, para a turma toda ver). TV e Chromebook usam a mesma.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import type { Estado, JogadorPub } from '../../shared/protocolo.ts';
import { FALHAS_PARA_TROCAR, PREPARAR_MS } from '../../shared/regras.ts';
import { MOTIVO_TEXTO, normalizar, type Motivo } from '../../shared/texto.ts';
import { Avatar } from './Avatar.tsx';
import { BombaCena } from './bomba3d.ts';
import type { Digitando, ErroVez } from './net.ts';
import { som } from './som.ts';

export interface Relogio { inicio: number; fim: number; dur: number }
const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const fracaoDe = (r: Relogio, agora = performance.now()) => (!r.dur || agora < r.inicio ? 1 : clamp((r.fim - agora) / r.dur));

/** Converte o tempo do servidor para o relógio deste aparelho a cada estado recebido. */
export function useRelogio(estado: Estado | null) {
  const ref = useRef<Relogio>({ inicio: 0, fim: 0, dur: 0 });
  const t = estado?.turno;
  useLayoutEffect(() => {
    const agora = performance.now();
    ref.current = t ? { inicio: agora + t.esperaMs, fim: agora + t.restanteMs, dur: t.duracaoMs } : { inicio: 0, fim: 0, dur: 0 };
  }, [estado, t]);
  return ref;
}

/** Marca a sílaba dentro do texto digitado (ignorando acentos): "con[fir]mar". */
export function destacar(texto: string, silaba?: string): ReactNode {
  if (!silaba) return texto;
  const chars = [...texto];
  const norm: string[] = [];
  const idx: number[] = [];
  chars.forEach((ch, i) => {
    for (const c of normalizar(ch)) {
      norm.push(c);
      idx.push(i);
    }
  });
  const j = norm.join('').indexOf(silaba);
  if (j < 0) return texto;
  const a = idx[j];
  const b = idx[j + silaba.length - 1] + 1;
  return <>{chars.slice(0, a).join('')}<mark>{chars.slice(a, b).join('')}</mark>{chars.slice(b).join('')}</>;
}

const tamanhoAvatar = (n: number) => (n <= 8 ? 104 : n <= 12 ? 92 : n <= 18 ? 80 : n <= 26 ? 70 : 60);
const RX = 0.42, RY = 0.36, CY = 0.54;

// Mesmo espaço (em pixels) entre vizinhos: com ângulos iguais a elipse larga aperta os lados. Meio passo deixa o topo livre para a bomba.
function angulosIguais(n: number, rx: number, ry: number): number[] {
  const P = 720, acum = [0], passo = (2 * Math.PI) / P;
  for (let k = 1; k <= P; k++) {
    const a = -Math.PI / 2 + passo * k, b = a - passo;
    acum.push(acum[k - 1] + Math.hypot(rx * (Math.cos(a) - Math.cos(b)), ry * (Math.sin(a) - Math.sin(b))));
  }
  const out: number[] = [];
  for (let i = 0, k = 0; i < n; i++) {
    const alvo = (acum[P] * (i + 0.5)) / n;
    while (acum[k + 1] < alvo) k++;
    out.push(-Math.PI / 2 + passo * k);
  }
  return out;
}
const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function useJanela() {
  const [t, setT] = useState({ w: innerWidth, h: innerHeight });
  useEffect(() => {
    const r = () => setT({ w: innerWidth, h: innerHeight });
    addEventListener('resize', r);
    return () => removeEventListener('resize', r);
  }, []);
  return t;
}

// ---------- bomba + anel + seta ----------
function Palco({ relogio, angulo, cenaRef, ativo }: {
  relogio: RefObject<Relogio>; angulo: number | null; cenaRef: RefObject<BombaCena | null>; ativo: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const anel = useRef<SVGCircleElement>(null);
  const [semWebgl, setSemWebgl] = useState(false);
  const C = 2 * Math.PI * 92;

  useEffect(() => {
    let cena: BombaCena;
    try {
      cena = new BombaCena(canvas.current!);
    } catch {
      setSemWebgl(true);
      return;
    }
    cenaRef.current = cena;
    cena.setFracao(() => fracaoDe(relogio.current));
    const obs = new ResizeObserver(([e]) => cena.tamanho(e.contentRect.width, e.contentRect.height));
    obs.observe(caixa.current!);
    return () => {
      obs.disconnect();
      cena.destruir();
      cenaRef.current = null;
    };
  }, [cenaRef, relogio]);

  // O anel acompanha o mesmo quadro da bomba (sem WebGL, um laço próprio).
  useEffect(() => {
    const pinta = (f: number) => {
      const el = anel.current;
      if (!el) return;
      el.style.strokeDashoffset = String(C * (1 - f));
      el.style.stroke = `hsl(${Math.round(150 * f)} 90% 58%)`;
    };
    if (cenaRef.current) {
      cenaRef.current.aoQuadro = pinta;
      return;
    }
    let raf = 0;
    const laco = () => ((raf = requestAnimationFrame(laco)), pinta(fracaoDe(relogio.current)));
    laco();
    return () => cancelAnimationFrame(raf);
  }, [C, cenaRef, relogio, semWebgl]);

  useEffect(() => cenaRef.current?.olhar(angulo), [angulo, cenaRef]);

  // Seta: gira pelo caminho mais curto.
  const giro = useRef(0);
  if (angulo !== null) {
    const alvo = (angulo * 180) / Math.PI;
    let d = (alvo - giro.current) % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    giro.current += d;
  }

  return (
    <div className="palco" ref={caixa}>
      <svg className={`anel${ativo ? '' : ' parado'}`} viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="92" className="anel-trilho" />
        <circle ref={anel} cx="100" cy="100" r="92" className="anel-tempo" strokeDasharray={C} />
      </svg>
      {angulo !== null && (
        <div className="seta" style={{ transform: `rotate(${giro.current}deg)` }} aria-hidden="true">
          <svg viewBox="0 0 60 44"><path d="M4 14h28V3l25 19-25 19V30H4z" /></svg>
        </div>
      )}
      {semWebgl ? <div className="bomba-2d" aria-hidden="true">💣</div> : <canvas ref={canvas} className="bomba-3d" aria-label="Bomba" />}
    </div>
  );
}

// ---------- roda ----------
export function Arena({ estado, relogio, meuId, digitando, erro, campo, centro, topo, aoRemover, sons = false }: {
  estado: Estado;
  relogio: RefObject<Relogio>;
  meuId?: string;
  digitando: Digitando;
  erro: ErroVez | null;
  campo?: ReactNode;
  centro?: ReactNode;
  topo?: ReactNode;
  aoRemover?: (j: JogadorPub) => void;
  sons?: boolean;
}) {
  const { w, h } = useJanela();
  const cena = useRef<BombaCena | null>(null);
  const turno = estado.fase === 'jogo' ? estado.turno : undefined;
  const lista = estado.fase === 'espera' ? estado.jogadores : estado.jogadores.filter((j) => j.naPartida);
  const espectadores = estado.fase === 'espera' ? [] : estado.jogadores.filter((j) => !j.naPartida);
  const n = lista.length;
  const tam = tamanhoAvatar(n);
  const angs = useMemo(() => angulosIguais(n, RX * w, RY * h), [n, w, h]);
  const ang = (i: number) => angs[i];
  const iVez = turno ? lista.findIndex((j) => j.id === turno.id) : -1;
  const anguloVez = iVez >= 0 ? Math.atan2(RY * h * Math.sin(ang(iVez)), RX * w * Math.cos(ang(iVez))) : null;
  const vez = iVez >= 0 ? lista[iVez] : undefined;

  // Efeitos de cada evento (acerto, explosão, troca de sílaba, início)
  const [efeito, setEfeito] = useState<{ acerto?: { id: string; palavra: string; silaba: string }; ferido?: string; troca?: { silaba: string; exemplos: string[] }; preparar?: boolean; tremor?: boolean }>({});
  const visto = useRef(estado.evento?.seq ?? 0);
  useEffect(() => {
    const ev = estado.evento;
    if (!ev || ev.seq <= visto.current) return;
    visto.current = ev.seq;
    const timers: number[] = [];
    const por = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    if (ev.tipo === 'aceita') {
      cena.current?.acertou();
      if (sons) som.aceita();
      setEfeito((e) => ({ ...e, acerto: { id: ev.id, palavra: ev.palavra, silaba: ev.silaba } }));
      por(1100, () => setEfeito((e) => ({ ...e, acerto: undefined })));
    } else if (ev.tipo === 'explodiu') {
      cena.current?.explodir();
      if (sons) som.boom();
      setEfeito((e) => ({ ...e, ferido: ev.id, tremor: !reduzido(), troca: ev.troca ?? e.troca }));
      por(650, () => setEfeito((e) => ({ ...e, tremor: false })));
      por(1400, () => setEfeito((e) => ({ ...e, ferido: undefined })));
      if (ev.troca) {
        if (sons) por(900, som.troca);
        por(5200, () => setEfeito((e) => ({ ...e, troca: undefined })));
      }
    } else if (ev.tipo === 'inicio') {
      if (sons) som.inicio();
      setEfeito({ preparar: true });
      por(PREPARAR_MS, () => setEfeito((e) => ({ ...e, preparar: false })));
    } else if (ev.tipo === 'fim' && sons) som.vitoria();
    return () => timers.forEach(clearTimeout);
  }, [estado.evento, sons]);

  // Palavra errada: a bomba balança e a caixa treme em vermelho
  const [aviso, setAviso] = useState<{ motivo: string; seq: number } | null>(null);
  const caixaPalavra = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!erro || erro.id !== turno?.id) return;
    cena.current?.errou();
    if (sons) som.erro();
    setAviso({ motivo: MOTIVO_TEXTO[erro.motivo as Motivo] ?? 'Não vale', seq: erro.seq });
    if (!reduzido()) caixaPalavra.current?.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-14px)' }, { transform: 'translateX(12px)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(0)' }],
      { duration: 380, easing: 'ease-out' });
    const t = setTimeout(() => setAviso(null), 1600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [erro]);

  // Tique-taque da TV, acelerando no fim
  useEffect(() => {
    if (!sons || !turno) return;
    let proximo = 0;
    const id = setInterval(() => {
      const f = fracaoDe(relogio.current);
      const agora = performance.now();
      if (f <= 0 || f >= 1 || agora < proximo) return;
      som.tique(f < 0.25);
      proximo = agora + (f > 0.5 ? 1000 : f > 0.25 ? 500 : 250);
    }, 50);
    return () => clearInterval(id);
  }, [sons, turno, relogio]);

  const textoVez = turno && digitando.id === turno.id ? digitando.texto : '';
  const mostrarAcerto = efeito.acerto && !campo;

  const avatares = useMemo(() => lista.map((j, i) => {
    const a = ang(i);
    const estilo = {
      left: `${50 + RX * 100 * Math.cos(a)}%`, top: `${CY * 100 + RY * 100 * Math.sin(a)}%`,
      '--tam': `${tam}px`, '--atraso': `${(i % 7) * -0.43}s`,
    } as CSSProperties;
    const morto = estado.fase !== 'espera' && j.vidas <= 0;
    const classes = ['jog', turno?.id === j.id && 'vez', morto && 'morto', !j.online && 'off', efeito.ferido === j.id && 'ferido',
      efeito.acerto?.id === j.id && 'acertou', j.id === meuId && 'eu', j.id === estado.vencedor && 'campeao'].filter(Boolean).join(' ');
    return (
      <div key={j.id} className={classes} style={estilo} data-testid={`jog-${j.nome}`}>
        <div className="jog-flutua">
          <div className="jog-aura" />
          <Avatar i={j.avatar} morto={morto} className="jog-svg" />
        </div>
        <div className="jog-nome">{j.id === meuId ? `${j.nome} (você)` : j.nome}</div>
        {estado.fase !== 'espera' && (
          <div className="jog-vidas" aria-label={`${j.vidas} vidas`}>
            {Array.from({ length: estado.config.vidas }, (_, k) => <i key={k} className={k < j.vidas ? 'cheio' : ''} />)}
          </div>
        )}
        {turno?.id === j.id && textoVez && j.id !== meuId && <div className="jog-balao">{textoVez}</div>}
        {efeito.acerto?.id === j.id && <div className="jog-mais">+1</div>}
        {!j.online && <div className="jog-off" title="Desconectado">offline</div>}
        {aoRemover && (
          <button className="jog-remover" onClick={() => aoRemover(j)} aria-label={`Tirar ${j.nome} da sala`} title="Tirar da sala">×</button>
        )}
      </div>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [lista, angs, tam, turno?.id, efeito.ferido, efeito.acerto?.id, meuId, estado.fase, estado.vencedor, estado.config.vidas, textoVez, aoRemover]);

  return (
    <div className={`arena${efeito.tremor ? ' tremor' : ''}`}>
      {topo}
      {avatares}
      <div className={`centro fase-${estado.fase}`}>
        <Palco relogio={relogio} angulo={anguloVez} cenaRef={cena} ativo={!!turno} />
        {centro ?? (turno && (
          <div className="jogada">
            <div className="silaba" key={turno.silaba} data-testid="silaba">{turno.silaba.toUpperCase()}</div>
            <div className="falhas" aria-label={`${turno.falhas} de ${FALHAS_PARA_TROCAR} já explodiram com estas letras`}>
              {Array.from({ length: FALHAS_PARA_TROCAR }, (_, k) => <i key={k} className={k < turno.falhas ? 'x' : ''} />)}
            </div>
            <div ref={caixaPalavra} className={`palavra${aviso ? ' errada' : ''}${mostrarAcerto ? ' certa' : ''}${campo ? ' minha' : ''}`}>
              {campo ?? (mostrarAcerto
                ? destacar(efeito.acerto!.palavra, efeito.acerto!.silaba)
                : textoVez ? destacar(textoVez, turno.silaba) : <span className="cursor">{vez ? `${vez.nome} está pensando…` : ''}</span>)}
            </div>
            <div className="aviso" aria-live="polite">{aviso?.motivo ?? ''}</div>
          </div>
        ))}
      </div>
      {efeito.preparar && <div className="preparar" aria-live="assertive"><span>Preparar…</span></div>}
      {efeito.troca && (
        <div className="troca" role="status">
          Ninguém achou <b>{efeito.troca.silaba.toUpperCase()}</b>! Dava:{' '}
          {efeito.troca.exemplos.map((p, k) => <span key={p}>{k > 0 && ' · '}{destacar(p, efeito.troca!.silaba)}</span>)}
        </div>
      )}
      {espectadores.length > 0 && (
        <div className="espectadores">Na próxima partida: {espectadores.map((j) => j.nome).join(', ')}</div>
      )}
    </div>
  );
}
