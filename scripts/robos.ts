// Coloca alunos-robô numa sala para testar sozinho. Ctrl+C tira todos.
// Uso: node scripts/robos.ts <código> [quantidade=8] [acerto=0.75]
//   SERVER_URL=https://tecbomba.onrender.com ORIGEM=https://fernandobalbino.github.io node scripts/robos.ts 1234
import { io, type Socket } from 'socket.io-client';
import { criarBanco, exemplos, normalizar, validar } from '../shared/palavras.ts';
import type { ClientEvents, ServerEvents } from '../shared/protocolo.ts';

const [code, qtd = '8', taxa = '0.75'] = process.argv.slice(2);
if (!/^\d{4}$/.test(code ?? '')) throw new Error('Informe o código da sala: node scripts/robos.ts 1234');
const SERVER = process.env.SERVER_URL ?? 'http://localhost:3000';
const ORIGEM = process.env.ORIGEM ?? 'http://localhost:5173';
const NOMES = ['Teclado', 'Monitor', 'Cabo', 'Placa', 'Fonte', 'Memória', 'Roteador', 'Antena', 'Bateria', 'Tela', 'Pente', 'Disco'];
const banco = criarBanco();
const usadas = new Set<string>();
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

for (let i = 0; i < Number(qtd); i++) {
  const s: Socket<ServerEvents, ClientEvents> = io(SERVER, { transports: ['websocket'], extraHeaders: { origin: ORIGEM } });
  let meu = '';
  let vez = '';
  s.on('connect', async () => {
    const r = await s.emitWithAck('aluno:entrar', { code, nome: `${NOMES[i % NOMES.length]} 🤖` });
    if (!r.ok) return console.error(r.error);
    meu = r.id;
  });
  s.on('estado', (e) => {
    if (e.evento?.tipo === 'aceita') usadas.add(normalizar(e.evento.palavra));
    const t = e.turno;
    if (e.fase !== 'jogo' || !t || t.id !== meu || vez === `${t.silaba}:${e.evento?.seq}`) return;
    vez = `${t.silaba}:${e.evento?.seq}`;
    const sabe = Math.random() < Number(taxa);
    const p = exemplos(banco, t.silaba, 14, usadas).find((w) => validar(banco, w, t.silaba, usadas).ok);
    setTimeout(async () => {
      const alvo = sabe && p ? p : `${t.silaba}${'xyz'.slice(0, 1 + Math.floor(Math.random() * 2))}`;
      for (let k = 1; k <= alvo.length; k++) {
        s.volatile.emit('aluno:digitar', { texto: alvo.slice(0, k) });
        await esperar(110 + Math.random() * 90);
      }
      if (sabe && p) await s.emitWithAck('aluno:palavra', { texto: p });
    }, t.esperaMs + 700 + Math.random() * 1800);
  });
}
console.log(`${qtd} robôs entrando na sala ${code} (Ctrl+C para tirar)`);
