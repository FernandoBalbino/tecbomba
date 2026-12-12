// /slide: apresentação para explicar o jogo na TV. Pouco texto, muita imagem: a roda de verdade (Arena) com jogadas
// simuladas e as palavras do banco com as letras em destaque. → / espaço / clique avançam, ← volta, F = tela cheia.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { Estado, Evento, JogadorPub, TurnoPub } from '../../shared/protocolo.ts';
import { normalizar } from '../../shared/texto.ts';
import { Arena, destacar, useRelogio } from './Arena.tsx';
import type { Digitando } from './net.ts';
import { DEMO_ACERTOS, DEMO_ESTOURO, EXEMPLOS, NAO_VALE, SEM_ACENTO, SEM_ESPACO, TAMBEM_VALE } from './slidesDados.ts';
import { Final, Logo, pedirTelaCheia } from './ui.tsx';

const ENDERECO = `${location.host}${import.meta.env.BASE_URL}`.replace(/\/$/, '');
const NOMES = ['Ana', 'Bruno', 'Carla', 'Davi', 'Eva', 'Felipe', 'Gabi', 'Hugo', 'Iris', 'João'];
const AVATARES = [0, 13, 26, 39, 7, 20, 33, 4, 17, 30];
const turma = (n = 8): JogadorPub[] => NOMES.slice(0, n).map((nome, i) => ({
  id: nome, nome, avatar: AVATARES[i], vidas: 3, palavras: 0, maior: '', online: true, naPartida: true, saiuEm: 0,
}));
const turno = (id: string, silaba: string, espera = 0, dur = 12000, falhas = 0): TurnoPub =>
  ({ id, silaba, falhas, duracaoMs: dur, restanteMs: espera + dur, esperaMs: espera });
const estadoFalso = (e: Partial<Estado> = {}): Estado =>
  ({ code: '4821', fase: 'jogo', config: { vidas: 3, tempo: 12 }, jogadores: turma(), usadas: 0, ...e });

// ---------- roda simulada ----------
type SemSeq<T> = T extends unknown ? Omit<T, 'seq'> : never;
type Ctl = {
  em: (ms: number, f: () => void) => void;
  muda: (f: (e: Estado) => Estado) => void;
  digita: (id: string, texto: string) => void;
  evento: (e: SemSeq<Evento>) => Evento;
};

/** A Arena de verdade, movida por um roteiro de jogadas no lugar do servidor. */
function RodaSimulada({ inicial, roteiro, legenda, centro }: { inicial: Estado; roteiro: (c: Ctl) => void; legenda?: ReactNode; centro?: ReactNode }) {
  const [estado, setEstado] = useState(inicial);
  const [digitando, setDigitando] = useState<Digitando>({ id: '', texto: '' });
  const relogio = useRelogio(estado);
  useEffect(() => {
    const timers: number[] = [];
    let seq = 0;
    roteiro({
      em: (ms, f) => void timers.push(window.setTimeout(f, ms)),
      muda: setEstado,
      digita: (id, texto) => setDigitando({ id, texto }),
      evento: (e) => ({ ...e, seq: ++seq }) as Evento,
    });
    return () => timers.forEach(clearTimeout);
  }, [roteiro]);
  return <Arena estado={estado} relogio={relogio} digitando={digitando} erro={null} centro={centro}
    topo={legenda && <div className="sl-legenda">{legenda}</div>} />;
}

/** Digita letra por letra a partir de `t0`; devolve quando termina. */
function digitar(c: Ctl, id: string, palavra: string, t0: number, passo = 170) {
  for (let k = 1; k <= palavra.length; k++) c.em(t0 + k * passo, () => c.digita(id, palavra.slice(0, k)));
  return t0 + palavra.length * passo;
}

function roteiroAcertos(c: Ctl) {
  const rodada = (k: number) => {
    const [id, silaba, palavra] = DEMO_ACERTOS[k % DEMO_ACERTOS.length];
    const [prox, sil2] = DEMO_ACERTOS[(k + 1) % DEMO_ACERTOS.length];
    c.em(digitar(c, id, palavra, 700) + 500, () => {
      c.muda((e) => ({
        ...e, evento: c.evento({ tipo: 'aceita', id, palavra, silaba }), turno: turno(prox, sil2, 450),
        jogadores: e.jogadores.map((j) => (j.id === id ? { ...j, palavras: j.palavras + 1 } : j)),
      }));
      c.digita('', '');
      rodada(k + 1);
    });
  };
  rodada(0);
}

function roteiroEstouro(c: Ctl) {
  const { silaba, exemplos, nova, acerto } = DEMO_ESTOURO;
  const DUR = 3800;
  const estoura = (id: string, prox: string, falhas: number) => {
    const troca = falhas === 3 ? { silaba, exemplos } : undefined;
    c.muda((e) => ({
      ...e, evento: c.evento({ tipo: 'explodiu', id, eliminado: false, troca }),
      turno: troca ? turno(prox, nova, 1700) : turno(prox, silaba, 1700, DUR, falhas),
      jogadores: e.jogadores.map((j) => (j.id === id ? { ...j, vidas: j.vidas - 1 } : j)),
    }));
    c.digita('', '');
  };
  const ciclo = () => {
    c.muda((e) => ({ ...e, jogadores: turma(), turno: turno('Eva', silaba, 0, DUR) }));
    c.em(900, () => c.digita('Eva', 'me'));
    c.em(1200, () => c.digita('Eva', 'men'));
    c.em(2400, () => c.digita('Eva', ''));
    c.em(DUR, () => estoura('Eva', 'Felipe', 1));
    c.em(DUR + 1700 + DUR, () => estoura('Felipe', 'Gabi', 2));
    c.em(DUR + 1700 + 1100, () => c.digita('Gabi', 'ima'));
    const t3 = 2 * (DUR + 1700) + DUR;
    c.em(DUR + 1700 + 2200, () => c.digita('Gabi', ''));
    c.em(t3, () => estoura('Gabi', 'Hugo', 3));
    const fim = digitar(c, 'Hugo', acerto, t3 + 1700 + 500);
    c.em(fim + 400, () => {
      c.muda((e) => ({ ...e, evento: c.evento({ tipo: 'aceita', id: 'Hugo', palavra: acerto, silaba: nova }), turno: turno('Iris', 'ca', 450) }));
      c.digita('', '');
    });
    c.em(fim + 4500, ciclo);
  };
  ciclo();
}

// ---------- telas ----------
const semRoteiro = () => {};
function Capa() {
  return (
    <RodaSimulada inicial={estadoFalso({ fase: 'espera', jogadores: turma(10) })} roteiro={semRoteiro} centro={
      <div className="sl-capa"><h1>Tec<b>Bomba</b></h1><p>Passe a bomba com palavras de informática</p></div>
    } />
  );
}

function Entrar() {
  return (
    <div className="sl-entrar">
      <div className="sl-tv">
        <div className="sl-tv-tela">
          <span className="cs-rotulo">Entre no site</span>
          <b className="sl-url">{ENDERECO}</b>
          <span className="cs-rotulo">e digite o código</span>
          <b className="sl-codigo">4821</b>
        </div>
        <div className="sl-tv-pe" />
        <span className="sl-legenda-objeto">TV do professor</span>
      </div>
      <div className="sl-seta" aria-hidden="true">
        <svg viewBox="0 0 60 44"><path d="M4 14h28V3l25 19-25 19V30H4z" /></svg>
      </div>
      <div className="sl-note">
        <div className="sl-note-tela">
          <Logo />
          <span className="sl-campo">Ana</span>
          <span className="sl-campo sl-campo-codigo">4821</span>
          <span className="btn primario">Entrar e jogar</span>
        </div>
        <div className="sl-note-base" />
        <span className="sl-legenda-objeto">Seu Chromebook</span>
      </div>
    </div>
  );
}

function Exemplo({ silaba, palavras }: { silaba: string; palavras: string[] }) {
  return (
    <div className="sl-exemplo">
      <div className="silaba sl-silaba">{silaba.toUpperCase()}</div>
      <ul className="sl-grade">
        {palavras.map((p, i) => (
          <li key={p} className="sl-palavra" style={{ '--i': i } as CSSProperties}>
            <span>{destacar(p, silaba)}</span><i className="sl-ok" aria-label="vale">✓</i>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Mostra em outra cor o que o jogo ignora: acento, espaço, hífen, maiúscula. */
const marcarIgnorado = (w: string) =>
  [...w].map((ch, i) => (normalizar(ch) === ch ? ch : <b key={i} className={`sl-dif${ch === ' ' ? ' sl-espaco' : ''}`}>{ch === ' ' ? ' ' : ch}</b>));

function Pares({ pares, sinal }: { pares: [string, string][]; sinal: string }) {
  return (
    <ul className={`sl-pares${pares.length > 4 ? ' sl-duas' : ''}`}>
      {pares.map(([a, b], i) => (
        <li key={a} className="sl-par" style={{ '--i': i } as CSSProperties}>
          <span className="sl-cartao"><span>{sinal === '=' ? marcarIgnorado(a) : a}</span></span>
          <span className="sl-sinal">{sinal}</span>
          <span className="sl-cartao sl-cartao-ok"><span>{b}</span><i className="sl-ok" aria-label="vale">✓</i></span>
        </li>
      ))}
    </ul>
  );
}

function NaoVale() {
  return (
    <div className="sl-exemplo">
      <div className="silaba sl-silaba">PU</div>
      <ul className="sl-grade sl-grade-nao">
        {NAO_VALE.map(({ texto, rotulo }, i) => (
          <li key={texto} className="sl-palavra sl-nao" style={{ '--i': i } as CSSProperties}>
            <span>{destacar(texto, 'pu')}</span><i className="sl-x" aria-label="não vale">✗</i>
            <small>{rotulo}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Campeao() {
  const jogadores = turma().map((j, i) => ({
    ...j, vidas: i ? 0 : 2, saiuEm: i ? 8 - i : 0, palavras: [7, 5, 6, 3, 4, 2, 1, 2][i], maior: i === 1 ? 'videoconferência' : 'computador',
  }));
  return <Final estado={estadoFalso({ fase: 'fim', jogadores, vencedor: 'Ana', usadas: 30 })} />;
}

const SLIDES: { titulo?: string; tela: () => ReactNode }[] = [
  { tela: () => <Capa /> },
  { titulo: 'Entre com nome e código', tela: () => <Entrar /> },
  { tela: () => <RodaSimulada inicial={estadoFalso({ turno: turno('Ana', 'pu') })} roteiro={roteiroAcertos} legenda="Sua vez: digite e aperte Enter" /> },
  ...EXEMPLOS.map((e) => ({ titulo: 'Tem as letras? Vale!', tela: () => <Exemplo {...e} /> })),
  { titulo: 'Acento não importa', tela: () => <Pares pares={SEM_ACENTO} sinal="=" /> },
  { titulo: 'Espaço e hífen não importam', tela: () => <Pares pares={SEM_ESPACO} sinal="=" /> },
  { titulo: 'Plural e verbo também valem', tela: () => <Pares pares={TAMBEM_VALE} sinal="→" /> },
  { titulo: 'Não vale', tela: () => <NaoVale /> },
  { tela: () => <RodaSimulada inicial={estadoFalso()} roteiro={roteiroEstouro} legenda={<>Estourou: perde <i className="coracao" /><br />3 estouros: letras novas</>} /> },
  { tela: () => <Campeao /> },
];

export function Slides() {
  const [i, setI] = useState(() => Math.min(SLIDES.length, Math.max(1, Number(location.hash.slice(1)) || 1)) - 1);
  useEffect(() => history.replaceState(null, '', `#${i + 1}`), [i]);
  useEffect(() => {
    const ir = (d: number) => setI((v) => Math.max(0, Math.min(SLIDES.length - 1, v + d)));
    const tecla = (e: KeyboardEvent) => {
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) ir(1);
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) ir(-1);
      else if (e.key === 'Home') setI(0);
      else if (e.key === 'End') setI(SLIDES.length - 1);
      else if (e.key.toLowerCase() === 'f') pedirTelaCheia();
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, []);
  const s = SLIDES[i];
  const ir = (d: number) => setI((v) => Math.max(0, Math.min(SLIDES.length - 1, v + d)));
  return (
    <main className="sl" onClick={() => ir(1)}>
      <section className={`sl-slide${s.titulo ? ' sl-fundo' : ''}`} key={i} aria-roledescription="slide" aria-label={`${i + 1} de ${SLIDES.length}`}>
        {s.titulo && <h1 className="sl-titulo">{s.titulo}</h1>}
        {s.tela()}
      </section>
      <nav className="sl-nav" onClick={(e) => e.stopPropagation()}>
        <button className="btn icone" onClick={() => ir(-1)} disabled={i === 0} aria-label="Slide anterior">‹</button>
        <div className="sl-pontos">
          {SLIDES.map((_, k) => <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Ir para o slide ${k + 1}`} />)}
        </div>
        <button className="btn icone" onClick={() => ir(1)} disabled={i === SLIDES.length - 1} aria-label="Próximo slide">›</button>
        <button className="btn icone" onClick={pedirTelaCheia} aria-label="Tela cheia" title="Tela cheia (F)">⛶</button>
      </nav>
    </main>
  );
}
