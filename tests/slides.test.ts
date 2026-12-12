import assert from 'node:assert/strict';
import { test } from 'node:test';
import { criarBanco, normalizar, validar } from '../shared/palavras.ts';
import { DEMO_ACERTOS, DEMO_ESTOURO, EXEMPLOS, NAO_VALE, SEM_ACENTO, SEM_ESPACO, TAMBEM_VALE } from '../web/src/slidesDados.ts';

const banco = criarBanco();
const vale = (texto: string, silaba: string) => validar(banco, texto, silaba, new Set()).ok;

test('exemplos dos slides valem com as letras mostradas', () => {
  for (const { silaba, palavras } of EXEMPLOS) {
    assert.ok(palavras.length >= 10, silaba);
    for (const p of palavras) assert.ok(vale(p, silaba), `${silaba}: ${p}`);
  }
});

test('pares "como digitar" valem dos dois jeitos', () => {
  for (const [a, b] of [...SEM_ACENTO, ...SEM_ESPACO, ...TAMBEM_VALE]) {
    assert.ok(banco.aceitas.has(normalizar(a)), a);
    assert.ok(banco.aceitas.has(normalizar(b)), b);
  }
});

test('slide "não vale" mostra o motivo certo', () => {
  for (const { texto, motivo } of NAO_VALE) {
    const usadas = motivo === 'usada' ? new Set([normalizar(texto)]) : new Set<string>();
    assert.deepEqual(validar(banco, texto, 'pu', usadas), { ok: false, motivo }, texto);
  }
});

test('demonstrações usam jogadas que valem', () => {
  for (const [, silaba, palavra] of DEMO_ACERTOS) assert.ok(vale(palavra, silaba), palavra);
  for (const p of DEMO_ESTOURO.exemplos) assert.ok(vale(p, DEMO_ESTOURO.silaba), p);
  assert.ok(vale(DEMO_ESTOURO.acerto, DEMO_ESTOURO.nova));
});
