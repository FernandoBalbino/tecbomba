import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { ClientEvents, Estado, ServerEvents } from '../../shared/protocolo.ts';

export const SERVIDOR: string = import.meta.env.VITE_SERVER_URL || `${location.protocol}//${location.hostname}:3000`;
export const socket: Socket<ServerEvents, ClientEvents> = io(SERVIDOR, { autoConnect: false, reconnectionDelayMax: 4000 });

// Render free dorme: um GET leve já começa a acordar o servidor enquanto a tela carrega.
fetch(`${SERVIDOR}/health`, { cache: 'no-store' }).catch(() => {});

type Ack<E extends keyof ClientEvents> = Parameters<NonNullable<Parameters<ClientEvents[E]>[1]>>[0];

/** Envia e espera a resposta (8 s). Sem resposta vira erro amigável. */
export async function pedir<E extends 'prof:criar' | 'prof:retomar' | 'prof:acao' | 'aluno:entrar' | 'aluno:retomar' | 'aluno:palavra'>(
  ev: E, p: Parameters<ClientEvents[E]>[0],
): Promise<Ack<E>> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return await (socket.timeout(8000) as any).emitWithAck(ev, p);
  } catch {
    return { ok: false, error: 'O servidor não respondeu. Confira a internet e tente de novo.' } as Ack<E>;
  }
}

/** Estado da conexão: quando demora, o servidor provavelmente está acordando. */
export function useConexao() {
  const [online, setOnline] = useState(socket.connected);
  const [demorando, setDemorando] = useState(false);
  useEffect(() => {
    const on = () => (setOnline(true), setDemorando(false));
    const off = () => setOnline(false);
    socket.on('connect', on);
    socket.on('disconnect', off);
    const t = setTimeout(() => setDemorando(!socket.connected), 3500);
    return () => {
      socket.off('connect', on);
      socket.off('disconnect', off);
      clearTimeout(t);
    };
  }, []);
  return { online, demorando };
}

export type Digitando = { id: string; texto: string };
export type ErroVez = { id: string; texto: string; motivo: string; seq: number };

/** Estado da sala + o que o aluno da vez digita + a última tentativa errada. */
export function useSala() {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [digitando, setDigitando] = useState<Digitando>({ id: '', texto: '' });
  const [erro, setErro] = useState<ErroVez | null>(null);
  useEffect(() => {
    const e = (s: Estado) => setEstado(s);
    const d = (p: Digitando) => setDigitando(p);
    let seq = 0;
    const r = (p: { id: string; texto: string; motivo: string }) => setErro({ ...p, seq: ++seq });
    socket.on('estado', e);
    socket.on('digitando', d);
    socket.on('erro', r);
    return () => {
      socket.off('estado', e);
      socket.off('digitando', d);
      socket.off('erro', r);
    };
  }, []);
  return { estado, digitando, setDigitando, erro, setErro };
}

export const guardar = (k: string, v: unknown) => localStorage.setItem(`tecbomba:${k}`, JSON.stringify(v));
export const lembrar = <T,>(k: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(`tecbomba:${k}`) ?? 'null');
  } catch {
    return null;
  }
};
export const esquecer = (k: string) => localStorage.removeItem(`tecbomba:${k}`);
