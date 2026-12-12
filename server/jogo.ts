// Regras do TecBomba sem rede (testadas em tests/jogo.test.ts). Relógio e sorte injetáveis.
import { randomUUID } from 'node:crypto';
import { criarBanco, criarSilabas, exemplos, validar, type Banco, type Motivo, type Silaba } from '../shared/palavras.ts';
import type { Config, Estado, Evento, Fase } from '../shared/protocolo.ts';
import {
  APAGAR_SALA_MS, AVATARES, CHANCE_3_LETRAS, DEPOIS_EXPLOSAO_MS, ENTRE_VEZES_MS, FALHAS_PARA_TROCAR, MAX_JOGADORES,
  MAX_NOME, MAX_TEXTO, MIN_PALAVRAS_2, MIN_PALAVRAS_3, PREPARAR_MS, TEMPO_OFFLINE_MS, TEMPO_PADRAO, TEMPOS, VIDAS,
} from '../shared/regras.ts';

// Omit distribuído em cada membro da união.
type SemSeq<T> = T extends unknown ? Omit<T, 'seq'> : never;

export class ErroJogo extends Error {}

export interface Jogador {
  id: string;
  token: string;
  nome: string;
  avatar: number;
  vidas: number;
  palavras: number;
  maior: string;
  online: boolean;
  naPartida: boolean;
  saiuEm: number;
}

export interface Turno {
  id: string;
  silaba: string;
  falhas: number;
  inicioEm: number;
  fimEm: number;
}

export interface Sala {
  code: string;
  profToken: string;
  config: Config;
  fase: Fase;
  jogadores: Map<string, Jogador>; // ordem de inserção = ordem da roda
  turno?: Turno;
  usadas: Set<string>;
  recentes: string[];
  evento?: Evento;
  seq: number;
  saidas: number;
  inicial: number; // quantos começaram a partida
  vencedor?: string;
  tocada: number;
}

const limpaNome = (n: unknown) =>
  String(n ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NOME);

export function configValida(c: Partial<Config> | undefined, base: Config = { vidas: VIDAS.padrao, tempo: TEMPO_PADRAO }): Config {
  const vidas = Math.round(Number(c?.vidas ?? base.vidas));
  const tempo = Number(c?.tempo ?? base.tempo);
  return {
    vidas: Number.isFinite(vidas) ? Math.min(VIDAS.max, Math.max(VIDAS.min, vidas)) : base.vidas,
    tempo: TEMPOS.includes(tempo) ? tempo : base.tempo,
  };
}

export class Jogo {
  salas = new Map<string, Sala>();
  readonly banco: Banco;
  readonly silabas: { duas: Silaba[]; tres: Silaba[] };
  agora: () => number;
  sorte: () => number;

  constructor(agora: () => number = Date.now, sorte: () => number = Math.random, banco = criarBanco()) {
    this.agora = agora;
    this.sorte = sorte;
    this.banco = banco;
    const todas = criarSilabas(banco, MIN_PALAVRAS_2, MIN_PALAVRAS_3);
    this.silabas = { duas: todas.filter((s) => s.s.length === 2), tres: todas.filter((s) => s.s.length === 3) };
  }

  // ---------- salas ----------
  criar(config?: Partial<Config>): Sala {
    let code = '';
    do code = String(1000 + Math.floor(this.sorte() * 9000));
    while (this.salas.has(code));
    const sala: Sala = {
      code, profToken: randomUUID(), config: configValida(config), fase: 'espera', jogadores: new Map(),
      usadas: new Set(), recentes: [], seq: 0, saidas: 0, inicial: 0, tocada: this.agora(),
    };
    this.salas.set(code, sala);
    return sala;
  }

  sala(code: unknown): Sala {
    const sala = this.salas.get(String(code ?? '').trim());
    if (!sala) throw new ErroJogo('Sala não encontrada. Confira o código na TV.');
    return sala;
  }

  prof(code: unknown, token: unknown): Sala {
    const sala = this.sala(code);
    if (sala.profToken !== token) throw new ErroJogo('Esta sala é de outro professor.');
    return sala;
  }

  tocar(sala: Sala) {
    sala.tocada = this.agora();
  }

  configurar(sala: Sala, c: Partial<Config>) {
    if (sala.fase === 'jogo') throw new ErroJogo('Mude as regras antes de começar.');
    sala.config = configValida(c, sala.config);
  }

  entrar(code: unknown, nome: unknown) {
    const sala = this.sala(code);
    let n = limpaNome(nome);
    if (n.length < 2) throw new ErroJogo('Digite seu nome (2 letras ou mais).');
    if (sala.jogadores.size >= MAX_JOGADORES) throw new ErroJogo('A sala está cheia.');
    const nomes = new Set([...sala.jogadores.values()].map((j) => j.nome.toLowerCase()));
    if (nomes.has(n.toLowerCase())) {
      let k = 2;
      while (nomes.has(`${n.slice(0, MAX_NOME - 3)} ${k}`.toLowerCase())) k++;
      n = `${n.slice(0, MAX_NOME - 3)} ${k}`;
    }
    const usados = new Set([...sala.jogadores.values()].map((j) => j.avatar));
    let avatar = 0;
    while (usados.has(avatar) && avatar < AVATARES) avatar++;
    if (avatar >= AVATARES) avatar = sala.jogadores.size % AVATARES;
    const jogador: Jogador = {
      id: randomUUID().slice(0, 8), token: randomUUID(), nome: n, avatar, vidas: sala.config.vidas, palavras: 0, maior: '',
      online: true, naPartida: sala.fase !== 'jogo', saiuEm: 0,
    };
    sala.jogadores.set(jogador.id, jogador);
    this.tocar(sala);
    return { sala, jogador };
  }

  retomar(code: unknown, token: unknown) {
    const sala = this.sala(code);
    const jogador = [...sala.jogadores.values()].find((j) => j.token === token);
    if (!jogador) throw new ErroJogo('Você saiu desta sala. Entre de novo.');
    jogador.online = true;
    return { sala, jogador };
  }

  remover(sala: Sala, id: unknown): Jogador {
    const j = sala.jogadores.get(String(id));
    if (!j) throw new ErroJogo('Aluno não encontrado.');
    const eraVez = sala.turno?.id === j.id;
    const roda = [...sala.jogadores.values()]; // antes de tirar, para achar quem vem depois dele
    sala.jogadores.delete(j.id);
    if (sala.fase === 'jogo' && !this.verificarFim(sala) && eraVez && sala.turno) {
      this.passarVez(sala, sala.turno.silaba, sala.turno.falhas, ENTRE_VEZES_MS, roda);
    }
    return j;
  }

  // ---------- partida ----------
  comecar(sala: Sala) {
    if (sala.fase === 'jogo') throw new ErroJogo('A partida já começou.');
    const presentes = [...sala.jogadores.values()].filter((j) => j.online);
    if (!presentes.length) throw new ErroJogo('Espere pelo menos um aluno entrar.');
    for (const j of sala.jogadores.values()) {
      Object.assign(j, { vidas: sala.config.vidas, palavras: 0, maior: '', naPartida: j.online, saiuEm: 0 });
    }
    sala.fase = 'jogo';
    sala.usadas.clear();
    sala.saidas = 0;
    sala.inicial = presentes.length;
    sala.vencedor = undefined;
    const primeiro = presentes[Math.floor(this.sorte() * presentes.length)];
    sala.turno = this.novoTurno(sala, primeiro, this.sortear(sala), 0, PREPARAR_MS);
    this.evento(sala, { tipo: 'inicio' });
  }

  encerrar(sala: Sala) {
    sala.fase = 'espera';
    sala.turno = undefined;
    sala.vencedor = undefined;
    for (const j of sala.jogadores.values()) Object.assign(j, { vidas: sala.config.vidas, naPartida: true, saiuEm: 0 });
  }

  /** Texto que o aluno da vez está digitando. Devolve o texto aceito (ou null se não é a vez dele). */
  digitar(sala: Sala, id: string, texto: unknown): string | null {
    if (sala.fase !== 'jogo' || sala.turno?.id !== id) return null;
    this.tocar(sala);
    return String(texto ?? '').slice(0, MAX_TEXTO);
  }

  palavra(sala: Sala, id: string, texto: unknown): { ok: true } | { ok: false; motivo: Motivo } {
    const t = sala.turno;
    if (sala.fase !== 'jogo' || !t || t.id !== id) throw new ErroJogo('Não é a sua vez.');
    this.tocar(sala);
    const bruto = String(texto ?? '').slice(0, MAX_TEXTO);
    const r = validar(this.banco, bruto, t.silaba, sala.usadas);
    if (!r.ok) return r;
    const j = sala.jogadores.get(id)!;
    sala.usadas.add(r.norm);
    j.palavras++;
    const palavra = bruto.trim().toLowerCase();
    if (r.norm.length > this.normLen(j.maior)) j.maior = palavra;
    this.evento(sala, { tipo: 'aceita', id, palavra, silaba: t.silaba });
    this.passarVez(sala, this.sortear(sala), 0, ENTRE_VEZES_MS);
    return { ok: true };
  }

  /** Relógio da bomba. Devolve true quando mudou algo (explodiu). */
  tick(sala: Sala): boolean {
    const t = sala.turno;
    if (sala.fase !== 'jogo' || !t || this.agora() < t.fimEm) return false;
    const j = sala.jogadores.get(t.id);
    let eliminado = false;
    if (j) {
      j.vidas = Math.max(0, j.vidas - 1);
      if (j.vidas === 0) {
        eliminado = true;
        j.saiuEm = ++sala.saidas;
      }
    }
    const falhas = t.falhas + 1;
    let silaba = t.silaba;
    let troca: { silaba: string; exemplos: string[] } | undefined;
    if (falhas >= FALHAS_PARA_TROCAR) {
      troca = { silaba, exemplos: exemplos(this.banco, silaba, 3, sala.usadas, this.sorte) };
      silaba = this.sortear(sala);
    }
    this.evento(sala, { tipo: 'explodiu', id: t.id, eliminado, troca });
    if (!this.verificarFim(sala)) this.passarVez(sala, silaba, troca ? 0 : falhas, DEPOIS_EXPLOSAO_MS);
    return true;
  }

  private vivos(sala: Sala) {
    return [...sala.jogadores.values()].filter((j) => j.naPartida && j.vidas > 0);
  }

  private verificarFim(sala: Sala): boolean {
    const vivos = this.vivos(sala);
    if (vivos.length === 0 || (sala.inicial >= 2 && vivos.length === 1)) {
      sala.fase = 'fim';
      sala.turno = undefined;
      sala.vencedor = vivos[0]?.id;
      if (vivos[0]) vivos[0].saiuEm = 0;
      this.evento(sala, { tipo: 'fim', vencedor: sala.vencedor });
      return true;
    }
    return false;
  }

  /** Passa a bomba para o próximo vivo depois de quem estava com ela. */
  private passarVez(sala: Sala, silaba: string, falhas: number, esperaMs: number, roda = [...sala.jogadores.values()]) {
    const i = roda.findIndex((j) => j.id === sala.turno?.id);
    for (let k = 1; k <= roda.length; k++) {
      const j = roda[(i + k) % roda.length];
      if (sala.jogadores.has(j.id) && j.naPartida && j.vidas > 0) {
        sala.turno = this.novoTurno(sala, j, silaba, falhas, esperaMs);
        return;
      }
    }
  }

  private novoTurno(sala: Sala, j: Jogador, silaba: string, falhas: number, esperaMs: number): Turno {
    const inicioEm = this.agora() + esperaMs;
    const dur = j.online ? sala.config.tempo * 1000 : Math.min(sala.config.tempo * 1000, TEMPO_OFFLINE_MS);
    return { id: j.id, silaba, falhas, inicioEm, fimEm: inicioEm + dur };
  }

  /** Sílaba nova: evita as 30 últimas e as que já não têm 3 respostas livres. */
  sortear(sala: Sala): string {
    const lista = this.sorte() < CHANCE_3_LETRAS ? this.silabas.tres : this.silabas.duas;
    for (let tent = 0; tent < 40; tent++) {
      const s = lista[Math.floor(this.sorte() * lista.length)].s;
      if (sala.recentes.includes(s)) continue;
      if (exemplos(this.banco, s, 3, sala.usadas).length < 3) continue;
      sala.recentes.push(s);
      if (sala.recentes.length > 30) sala.recentes.shift();
      return s;
    }
    return lista[0].s;
  }

  private normLen(s: string) {
    return s.normalize('NFD').replace(/[^a-z0-9]/gi, '').length;
  }

  private evento(sala: Sala, e: SemSeq<Evento>) {
    sala.evento = { ...e, seq: ++sala.seq } as Evento;
  }

  // ---------- telas ----------
  view(sala: Sala): Estado {
    const agora = this.agora();
    const t = sala.turno;
    return {
      code: sala.code,
      fase: sala.fase,
      config: sala.config,
      jogadores: [...sala.jogadores.values()].map(({ token: _t, ...pub }) => pub),
      turno: t && {
        id: t.id, silaba: t.silaba, falhas: t.falhas, duracaoMs: t.fimEm - t.inicioEm,
        restanteMs: Math.max(0, t.fimEm - agora), esperaMs: Math.max(0, t.inicioEm - agora),
      },
      evento: sala.evento,
      vencedor: sala.vencedor,
      usadas: sala.usadas.size,
    };
  }

  limpar() {
    const agora = this.agora();
    for (const [code, sala] of this.salas) if (agora - sala.tocada > APAGAR_SALA_MS) this.salas.delete(code);
  }
}
