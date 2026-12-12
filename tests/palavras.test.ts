import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conjugar, criarBanco, criarSilabas, exemplos, normalizar, validar } from '../shared/palavras.ts';
import { MIN_PALAVRAS_2, MIN_PALAVRAS_3 } from '../shared/regras.ts';

const banco = criarBanco();
const aceita = (w: string) => banco.aceitas.has(normalizar(w));

test('banco é grande', () => {
  assert.ok(banco.bases.length >= 3500, `bases: ${banco.bases.length}`);
  assert.ok(banco.aceitas.size >= 17000, `formas: ${banco.aceitas.size}`);
});

test('acento, maiúscula, hífen e espaço não importam', () => {
  assert.equal(normalizar('Açúcar'), 'acucar');
  assert.equal(normalizar('Placa-Mãe'), 'placamae');
  for (const w of ['conexao', 'CONEXÃO', 'conexoes', 'placa mae', 'placamae', 'PLACA-MÃE', 'placa de video', 'antivirus', 'memoria'])
    assert.ok(aceita(w), w);
});

test('verbos conjugados e plurais entram', () => {
  for (const w of ['pesquisar', 'pesquisando', 'digitou', 'digitei', 'cliquei', 'clique', 'bloqueia', 'exclui', 'imprimiu',
    'protejo', 'naveguei', 'comecei', 'instalado', 'formatada', 'roteadores', 'paineis', 'senhas', 'escrito', 'feito', 'aberto'])
    assert.ok(aceita(w), w);
  assert.deepEqual(conjugar('digitar').slice(0, 3), ['digitar', 'digitando', 'digitado']);
});

test('palavra fora da informática não vale', () => {
  for (const w of ['banana', 'cachorro', 'futebol', 'acucar']) assert.ok(!aceita(w), w);
});

test('sem palavras em inglês', () => {
  for (const w of ['mouse', 'firewall', 'download', 'software', 'hardware', 'notebook', 'pendrive', 'wifi', 'backup', 'login',
    'site', 'link', 'email', 'hacker', 'bluetooth', 'online', 'google', 'windows', 'bug', 'cookie'])
    assert.ok(!aceita(w), w);
});

test('composta vale junta ou separada', () => {
  for (const w of ['tecladomecanico', 'teclado mecanico', 'Teclado Mecânico', 'teclados mecanicos', 'placadevideo',
    'placas de video', 'cartuchodetinta', 'caixa de som', 'caixadesom', 'fonte de alimentacao'])
    assert.ok(aceita(w), w);
});

test('validar: sílaba, banco e repetida', () => {
  const usadas = new Set<string>();
  assert.deepEqual(validar(banco, 'Teclado', 'cla', usadas), { ok: true, norm: 'teclado' });
  assert.deepEqual(validar(banco, 'roteador', 'cla', usadas), { ok: false, motivo: 'sem-silaba' });
  assert.deepEqual(validar(banco, 'cla', 'cla', usadas), { ok: false, motivo: 'curta' });
  assert.deepEqual(validar(banco, 'clarinete', 'cla', usadas), { ok: false, motivo: 'nao-existe' });
  usadas.add('teclado');
  assert.deepEqual(validar(banco, 'TECLADO', 'cla', usadas), { ok: false, motivo: 'usada' });
  assert.equal(validar(banco, 'teclado mecânico', 'cla', usadas).ok, true);
  assert.equal(validar(banco, 'confirmar', 'fir', usadas).ok, true);
});

test('toda sílaba sorteável tem várias respostas', () => {
  const silabas = criarSilabas(banco, MIN_PALAVRAS_2, MIN_PALAVRAS_3);
  assert.ok(silabas.length >= 250, `sílabas: ${silabas.length}`);
  for (const { s, total } of silabas) {
    assert.ok(total >= (s.length === 2 ? MIN_PALAVRAS_2 : MIN_PALAVRAS_3), s);
    assert.equal(exemplos(banco, s, 3).length, 3, s);
  }
  assert.ok(exemplos(banco, 'cla', 10).length >= 3);
});
