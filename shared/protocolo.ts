// Mensagens entre telas e servidor. Todas as telas recebem o mesmo `Estado` (um envio só por sala).
import type { Motivo } from './texto.ts';

export interface Config {
  vidas: number;
  tempo: number; // segundos
}

export type Fase = 'espera' | 'jogo' | 'fim';

export interface JogadorPub {
  id: string;
  nome: string;
  avatar: number;
  vidas: number;
  palavras: number;
  maior: string; // maior palavra acertada
  online: boolean;
  naPartida: boolean; // entrou depois do começo: espera a próxima
  saiuEm: number; // ordem de eliminação (0 = ainda vivo)
}

export interface TurnoPub {
  id: string;
  silaba: string;
  falhas: number;
  duracaoMs: number;
  restanteMs: number; // até a bomba estourar, medido no envio
  esperaMs: number; // até o relógio começar a correr
}

export type Evento =
  | { seq: number; tipo: 'inicio' }
  | { seq: number; tipo: 'aceita'; id: string; palavra: string; silaba: string }
  | { seq: number; tipo: 'explodiu'; id: string; eliminado: boolean; troca?: { silaba: string; exemplos: string[] } }
  | { seq: number; tipo: 'fim'; vencedor?: string };

export interface Estado {
  code: string;
  fase: Fase;
  config: Config;
  jogadores: JogadorPub[]; // ordem de entrada = ordem da roda
  turno?: TurnoPub;
  evento?: Evento;
  vencedor?: string;
  usadas: number;
}

export type Resp<T = object> = ({ ok: true } & T) | { ok: false; error: string };

export type AcaoProf =
  | { acao: 'config'; config: Partial<Config> }
  | { acao: 'comecar' }
  | { acao: 'encerrar' }
  | { acao: 'remover'; id: string };

export interface ClientEvents {
  'prof:criar': (p: { config?: Partial<Config> }, cb: (r: Resp<{ code: string; token: string }>) => void) => void;
  'prof:retomar': (p: { code: string; token: string }, cb: (r: Resp) => void) => void;
  'prof:acao': (p: AcaoProf, cb: (r: Resp) => void) => void;
  'aluno:entrar': (p: { code: string; nome: string }, cb: (r: Resp<{ id: string; token: string }>) => void) => void;
  'aluno:retomar': (p: { code: string; token: string }, cb: (r: Resp<{ id: string }>) => void) => void;
  'aluno:digitar': (p: { texto: string }) => void;
  'aluno:palavra': (p: { texto: string }, cb: (r: Resp | { ok: false; motivo: Motivo; error: string }) => void) => void;
}

export interface ServerEvents {
  estado: (e: Estado) => void;
  digitando: (p: { id: string; texto: string }) => void;
  erro: (p: { id: string; texto: string; motivo: Motivo }) => void;
  ocioso: () => void;
  removido: () => void;
}
