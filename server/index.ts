// Servidor de tempo real (Render free). Guarda só a sala, valida a palavra e repassa o que o aluno da vez digita.
// Telas, bomba 3D, avatares e sons rodam no navegador (GitHub Pages).
import { createServer } from 'node:http';
import { Server, type Socket } from 'socket.io';
import { MOTIVO_TEXTO } from '../shared/palavras.ts';
import type { ClientEvents, ServerEvents } from '../shared/protocolo.ts';
import { OCIOSO_MS } from '../shared/regras.ts';
import { ErroJogo, Jogo, type Sala } from './jogo.ts';

type Auth = { code: string; papel: 'prof' } | { code: string; papel: 'aluno'; id: string };
type Data = { auth?: Auth; desde: number };
type Sock = Socket<ClientEvents, ServerEvents, Record<string, never>, Data>;

export function criarServidor(origens: string[], jogo = new Jogo()) {
  const http = createServer((req, res) => {
    if (req.url?.startsWith('/health')) {
      res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
      res.end(JSON.stringify({ ok: true, salas: jogo.salas.size }));
      return;
    }
    res.writeHead(404).end();
  });
  const io = new Server<ClientEvents, ServerEvents, Record<string, never>, Data>(http, {
    cors: { origin: origens, methods: ['GET', 'POST'] },
    allowRequest: (req, cb) => cb(null, !req.headers.origin || origens.includes(req.headers.origin)),
    maxHttpBufferSize: 4 * 1024,
    perMessageDeflate: false,
    serveClient: false,
  });

  // Várias mudanças no mesmo instante viram um envio só. O estado é igual para todos: um `emit` por sala.
  const pendentes = new Set<string>();
  const avisar = (sala: Sala) => {
    if (pendentes.has(sala.code)) return;
    pendentes.add(sala.code);
    queueMicrotask(() => {
      pendentes.delete(sala.code);
      if (jogo.salas.has(sala.code)) io.to(sala.code).emit('estado', jogo.view(sala));
    });
  };

  // Relógio das bombas: só olha as salas em jogo.
  setInterval(() => {
    for (const sala of jogo.salas.values()) if (sala.fase === 'jogo' && jogo.tick(sala)) avisar(sala);
  }, 100).unref();

  // Sala parada há muito tempo: desconecta todos para o Render free poder dormir. As telas mostram "Continuar".
  setInterval(() => {
    const agora = Date.now();
    jogo.limpar();
    for (const sala of jogo.salas.values()) {
      if (agora - sala.tocada < OCIOSO_MS) continue;
      io.to(sala.code).emit('ocioso');
      io.in(sala.code).disconnectSockets(true);
    }
    for (const s of io.sockets.sockets.values()) if (!s.data.auth && agora - s.data.desde > 10 * 60_000) s.disconnect(true);
  }, 60_000).unref();

  const responder = <T extends object>(cb: unknown, fn: () => T) => {
    if (typeof cb !== 'function') return;
    try {
      cb({ ok: true, ...fn() });
    } catch (err) {
      cb({ ok: false, error: err instanceof ErroJogo ? err.message : 'Erro inesperado. Tente de novo.' });
      if (!(err instanceof ErroJogo)) console.error(err);
    }
  };

  const entrarNaSala = (s: Sock, sala: Sala, auth: Auth) => {
    s.data.auth = auth;
    s.join(sala.code);
    s.emit('estado', jogo.view(sala));
  };

  io.on('connection', (socket: Sock) => {
    socket.data.desde = Date.now();
    const doAluno = () => {
      const a = socket.data.auth;
      const sala = a?.papel === 'aluno' ? jogo.salas.get(a.code) : undefined;
      return a?.papel === 'aluno' && sala ? { id: a.id, sala } : undefined;
    };

    socket.on('prof:criar', (p, cb) =>
      responder(cb, () => {
        const sala = jogo.criar(p?.config);
        entrarNaSala(socket, sala, { code: sala.code, papel: 'prof' });
        return { code: sala.code, token: sala.profToken };
      }));

    socket.on('prof:retomar', (p, cb) =>
      responder(cb, () => {
        const sala = jogo.prof(p?.code, p?.token);
        jogo.tocar(sala);
        entrarNaSala(socket, sala, { code: sala.code, papel: 'prof' });
        return {};
      }));

    socket.on('prof:acao', (p, cb) =>
      responder(cb, () => {
        const a = socket.data.auth;
        if (a?.papel !== 'prof') throw new ErroJogo('Só o professor pode fazer isso.');
        const sala = jogo.sala(a.code);
        jogo.tocar(sala);
        switch (p?.acao) {
          case 'config': jogo.configurar(sala, p.config ?? {}); break;
          case 'comecar': jogo.comecar(sala); break;
          case 'encerrar': jogo.encerrar(sala); break;
          case 'remover': {
            const j = jogo.remover(sala, p.id);
            for (const s of io.sockets.adapter.rooms.get(sala.code) ?? []) {
              const sock = io.sockets.sockets.get(s);
              const sa = sock?.data.auth;
              if (sock && sa?.papel === 'aluno' && sa.id === j.id) {
                sock.emit('removido');
                sock.leave(sala.code);
                sock.data.auth = undefined;
              }
            }
            break;
          }
          default: throw new ErroJogo('Ação desconhecida.');
        }
        avisar(sala);
        return {};
      }));

    socket.on('aluno:entrar', (p, cb) =>
      responder(cb, () => {
        const { sala, jogador } = jogo.entrar(p?.code, p?.nome);
        entrarNaSala(socket, sala, { code: sala.code, papel: 'aluno', id: jogador.id });
        avisar(sala);
        return { id: jogador.id, token: jogador.token };
      }));

    socket.on('aluno:retomar', (p, cb) =>
      responder(cb, () => {
        const { sala, jogador } = jogo.retomar(p?.code, p?.token);
        entrarNaSala(socket, sala, { code: sala.code, papel: 'aluno', id: jogador.id });
        avisar(sala);
        return { id: jogador.id };
      }));

    // Cada tecla do aluno da vez vai para a turma (volatile: se a rede engasgar, a próxima tecla corrige).
    socket.on('aluno:digitar', (p) => {
      const al = doAluno();
      const texto = al ? jogo.digitar(al.sala, al.id, p?.texto) : null;
      if (al && texto !== null) socket.to(al.sala.code).volatile.emit('digitando', { id: al.id, texto });
    });

    socket.on('aluno:palavra', (p, cb) => {
      if (typeof cb !== 'function') return;
      const al = doAluno();
      if (!al) return cb({ ok: false, error: 'Entre em uma sala primeiro.' });
      try {
        const r = jogo.palavra(al.sala, al.id, p?.texto);
        if (r.ok) {
          avisar(al.sala);
          cb({ ok: true });
        } else {
          const texto = String(p?.texto ?? '').slice(0, 30);
          socket.to(al.sala.code).emit('erro', { id: al.id, texto, motivo: r.motivo });
          cb({ ok: false, motivo: r.motivo, error: MOTIVO_TEXTO[r.motivo] });
        }
      } catch (err) {
        cb({ ok: false, error: err instanceof ErroJogo ? err.message : 'Erro inesperado.' });
      }
    });

    socket.on('disconnect', () => {
      const a = socket.data.auth;
      const sala = a && jogo.salas.get(a.code);
      if (!a || !sala || a.papel !== 'aluno') return;
      const j = sala.jogadores.get(a.id);
      // Outra aba do mesmo aluno ainda conectada? Então continua online.
      const outra = [...(io.sockets.adapter.rooms.get(sala.code) ?? [])].some((sid) => {
        const sa = io.sockets.sockets.get(sid)?.data.auth;
        return sid !== socket.id && sa?.papel === 'aluno' && sa.id === a.id;
      });
      if (j && !outra) {
        j.online = false;
        avisar(sala);
      }
    });
  });

  return { http, io, jogo };
}

if (import.meta.main) {
  const origens = (process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173').split(',').map((s) => s.trim());
  const porta = Number(process.env.PORT ?? 3000);
  criarServidor(origens).http.listen(porta, () => console.log(`TecBomba: servidor na porta ${porta} (origens: ${origens.join(', ')})`));
}
