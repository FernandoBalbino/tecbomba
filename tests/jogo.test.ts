import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exemplos } from '../shared/palavras.ts';
import { DEPOIS_EXPLOSAO_MS, FALHAS_PARA_TROCAR, PREPARAR_MS } from '../shared/regras.ts';
import { Jogo, type Sala } from '../server/jogo.ts';

function montar(n: number, config = { vidas: 2, tempo: 10 }) {
  let agora = 1_000_000;
  let semente = 7;
  const jogo = new Jogo(() => agora, () => ((semente = (semente * 16807) % 2147483647) / 2147483647));
  const sala = jogo.criar(config);
  const ids = Array.from({ length: n }, (_, i) => jogo.entrar(sala.code, `Aluno ${i + 1}`).jogador.id);
  return { jogo, sala, ids, passar: (ms: number) => (agora += ms) };
}
const resposta = (jogo: Jogo, sala: Sala) => exemplos(jogo.banco, sala.turno!.silaba, 1, sala.usadas)[0];
const estourar = (jogo: Jogo, sala: Sala, passar: (ms: number) => void) => {
  passar(sala.turno!.fimEm - jogo.agora());
  assert.ok(jogo.tick(sala));
};

test('avatares e nomes não se repetem', () => {
  const { jogo, sala } = montar(23);
  const js = [...sala.jogadores.values()];
  assert.equal(new Set(js.map((j) => j.avatar)).size, 23);
  const { jogador } = jogo.entrar(sala.code, 'Aluno 1');
  assert.equal(jogador.nome, 'Aluno 1 2');
});

test('acerto passa a bomba com sílaba nova; palavra repetida não vale', () => {
  const { jogo, sala, passar } = montar(3);
  jogo.comecar(sala);
  passar(PREPARAR_MS);
  const vez = sala.turno!.id;
  const palavra = resposta(jogo, sala);
  assert.deepEqual(jogo.palavra(sala, vez, palavra), { ok: true });
  assert.notEqual(sala.turno!.id, vez);
  assert.equal(sala.jogadores.get(vez)!.palavras, 1);
  assert.equal(sala.evento?.tipo, 'aceita');
  assert.throws(() => jogo.palavra(sala, vez, palavra), /Não é a sua vez/);
});

test('mesma sílaba passa adiante até 3 explosões seguidas, depois troca e mostra exemplos', () => {
  const { jogo, sala, passar } = montar(4, { vidas: 3, tempo: 10 });
  jogo.comecar(sala);
  const silaba = sala.turno!.silaba;
  const quem: string[] = [];
  for (let i = 1; i < FALHAS_PARA_TROCAR; i++) {
    quem.push(sala.turno!.id);
    estourar(jogo, sala, passar);
    assert.equal(sala.turno!.silaba, silaba);
    assert.equal(sala.turno!.falhas, i);
  }
  estourar(jogo, sala, passar);
  assert.notEqual(sala.turno!.silaba, silaba);
  assert.equal(sala.turno!.falhas, 0);
  const ev = sala.evento;
  assert.ok(ev?.tipo === 'explodiu' && ev.troca?.silaba === silaba && ev.troca.exemplos.length === 3);
  assert.equal(new Set(quem).size, quem.length, 'cada explosão foi de um aluno diferente');
  assert.equal(sala.turno!.fimEm - jogo.agora(), DEPOIS_EXPLOSAO_MS + 10_000);
});

test('sem vidas sai da roda; o último vivo vence', () => {
  const { jogo, sala, passar } = montar(2, { vidas: 1, tempo: 6 });
  jogo.comecar(sala);
  const perdedor = sala.turno!.id;
  estourar(jogo, sala, passar);
  assert.equal(sala.fase, 'fim');
  const vencedor = [...sala.jogadores.keys()].find((id) => id !== perdedor);
  assert.equal(sala.vencedor, vencedor);
  assert.equal(sala.jogadores.get(perdedor)!.saiuEm, 1);
});

test('quem entra no meio espera a próxima; remover o aluno da vez passa a bomba', () => {
  const { jogo, sala } = montar(3);
  jogo.comecar(sala);
  const atrasado = jogo.entrar(sala.code, 'Atrasado').jogador;
  assert.equal(atrasado.naPartida, false);
  const vez = sala.turno!.id;
  jogo.remover(sala, vez);
  assert.notEqual(sala.turno!.id, vez);
  assert.notEqual(sala.turno!.id, atrasado.id);
  jogo.encerrar(sala);
  assert.equal(sala.fase, 'espera');
  assert.equal(atrasado.naPartida, true);
});

test('reconectar com o token devolve o mesmo aluno', () => {
  const { jogo, sala } = montar(1);
  const j = [...sala.jogadores.values()][0];
  j.online = false;
  assert.equal(jogo.retomar(sala.code, j.token).jogador.id, j.id);
  assert.equal(j.online, true);
  assert.throws(() => jogo.retomar(sala.code, 'outro'), /Entre de novo/);
});
