// Partida de ponta a ponta com prints: TV do professor (1366×768), dois alunos de verdade (Chromebook) e 20 alunos-robô.
// Uso local (servidor e Vite rodando): node scripts/e2e.ts
// Em produção:
//   E2E_URL=https://fernandobalbino.github.io/tecbomba/ SERVER_URL=https://tecbomba.onrender.com OUT=qa-evidence/producao node scripts/e2e.ts
import { chromium, type Page } from 'playwright';
import { io, type Socket } from 'socket.io-client';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { criarBanco, exemplos, normalizar, validar } from '../shared/palavras.ts';
import type { ClientEvents, Estado, ServerEvents } from '../shared/protocolo.ts';

const URL = process.env.E2E_URL ?? 'http://localhost:5173/tecbomba/';
const SERVER = process.env.SERVER_URL ?? 'http://localhost:3000';
const OUT = process.env.OUT ?? 'qa-evidence';
const ROBOS = Number(process.env.ROBOS ?? 20);
mkdirSync(OUT, { recursive: true });

type S = Socket<ServerEvents, ClientEvents>;
const banco = criarBanco();
const usadas = new Set<string>();
const passo = (msg: string) => console.log('•', msg);
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
const palavraPara = (silaba: string) =>
  exemplos(banco, silaba, 14, usadas).find((p) => validar(banco, p, silaba, usadas).ok);

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const erros: string[] = [];
const abrir = async (rota: string) => {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => erros.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && erros.push(`console: ${m.text()}`));
  await page.goto(URL + rota);
  return page;
};
const print = (p: Page, nome: string) => p.screenshot({ path: `${OUT}/${nome}.png` });

// ---------- TV ----------
const tv = await abrir('#professor');
const code = (await tv.getByTestId('codigo').textContent({ timeout: 60_000 }))!.trim();
passo(`sala ${code}`);
// Partida curta para o teste: bomba de 6 s e 1 vida (cada estouro elimina).
await tv.getByRole('radio', { name: '6s' }).click();
for (const v of ['2', '1']) {
  await tv.getByRole('button', { name: 'Menos vidas' }).click();
  await tv.getByTestId('vidas').filter({ hasText: v }).waitFor(); // o valor vem do servidor
}

// ---------- alunos de verdade ----------
const entrar = async (nome: string) => {
  const p = await abrir('');
  await p.getByPlaceholder('Como a turma te chama').fill(nome);
  await p.getByPlaceholder('Está na TV').fill(code);
  await p.getByRole('button', { name: /Entrar/ }).click();
  await p.getByText('Espere o professor começar').waitFor();
  return p;
};
const ana = await entrar('Ana');
const bruno = await entrar('Bruno');
await print(ana, '02-aluno-espera');

// ---------- robôs ----------
const robos: S[] = [];
let ultimo: Estado | undefined;
for (let i = 0; i < ROBOS; i++) {
  const s: S = io(SERVER, { transports: ['websocket'], extraHeaders: { origin: new globalThis.URL(URL).origin } });
  await new Promise((ok) => s.once('connect', () => ok(null)));
  const r = await s.emitWithAck('aluno:entrar', { code, nome: `Robô ${i + 1}` });
  assert.ok(r.ok, `robô ${i + 1} não entrou`);
  const meu = r.id;
  let vez = '';
  let acerta = true;
  s.on('estado', (e) => {
    if (i === 0) ultimo = e;
    if (e.evento?.tipo === 'aceita') usadas.add(normalizar(e.evento.palavra));
    const t = e.turno;
    if (e.fase !== 'jogo' || !t || t.id !== meu) return;
    const chave = `${t.silaba}:${e.evento?.seq}`;
    if (chave === vez) return;
    vez = chave;
    if (!acerta) return; // deixa a bomba estourar
    setTimeout(async () => {
      const p = palavraPara(t.silaba);
      if (!p) return;
      for (let k = 1; k <= p.length; k++) {
        s.volatile.emit('aluno:digitar', { texto: p.slice(0, k) });
        await esperar(90);
      }
      await s.emitWithAck('aluno:palavra', { texto: p });
    }, t.esperaMs + 400 + Math.random() * 600);
  });
  (s as S & { errar?: () => void }).errar = () => (acerta = false);
  robos.push(s);
}
passo(`${ROBOS} robôs na sala`);
await tv.getByText(`${ROBOS + 2} na sala`).waitFor({ timeout: 10_000 }).catch(() => {});
await print(tv, '01-tv-sala-cheia');

// avatares e nomes únicos
assert.ok(ultimo, 'robô não recebeu estado');
const avatares = new Set(ultimo.jogadores.map((j) => j.avatar));
assert.equal(avatares.size, ultimo.jogadores.length, 'avatares repetidos');
passo(`${avatares.size} avatares diferentes`);

// ---------- jogo ----------
await tv.getByTestId('comecar').click();
await tv.getByTestId('silaba').waitFor({ timeout: 10_000 });
await print(tv, '03-tv-comecou');

// Ana e Bruno jogam pelo teclado, sem clicar: o campo já vem focado na vez deles.
let printouDigitando = false;
let semAcento = '';
let humanosErram = false;
const jogarHumano = async (p: Page, nome: string) => {
  while (true) {
    const campo = p.getByTestId('campo');
    const fim = p.locator('.final');
    await Promise.race([campo.waitFor({ timeout: 0 }).catch(() => {}), fim.waitFor({ timeout: 0 }).catch(() => {})]);
    if (await fim.isVisible()) return;
    if (humanosErram) { await campo.waitFor({ state: 'detached', timeout: 0 }).catch(() => {}); continue; }
    await esperar(150);
    const silaba = normalizar((await p.getByTestId('silaba').textContent()) ?? '');
    const palavra = palavraPara(silaba);
    if (!palavra) { await esperar(500); continue; }
    const digitar = normalizar(palavra); // sem acento e sem hífen: tem que valer igual
    if (digitar !== palavra && !semAcento) semAcento = `${digitar} → ${palavra}`;
    assert.ok(await campo.evaluate((el) => el === document.activeElement), `${nome}: campo sem foco na vez`);
    await p.keyboard.type(digitar.slice(0, -1), { delay: 70 });
    if (!printouDigitando) {
      printouDigitando = true;
      await tv.locator('.palavra').filter({ hasText: digitar.slice(0, -1) }).waitFor({ timeout: 3000 });
      await print(tv, '04-tv-aluno-digitando');
      await print(p, '05-aluno-sua-vez');
      await print(p === ana ? bruno : ana, '06-outro-aluno-vendo');
    }
    await p.keyboard.type(digitar.slice(-1));
    await p.keyboard.press('Enter');
    await campo.waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
  }
};
const humanos = Promise.all([jogarHumano(ana, 'Ana'), jogarHumano(bruno, 'Bruno')]);

// Deixa rodar umas vezes, depois os robôs passam a errar: testa troca de sílaba e eliminação.
// Roda até um aluno de verdade jogar pelo menos uma vez (máx. 90 s).
for (let t = 0; t < 180 && !printouDigitando; t++) await esperar(500);
assert.ok(printouDigitando, 'nenhum aluno de verdade teve a vez');
await esperar(3000);
await print(tv, '07-tv-meio-do-jogo');
robos.forEach((s) => (s as S & { errar: () => void }).errar());
humanosErram = true;
passo('todos passam a deixar a bomba estourar');
// Com 1 vida, a troca (3º estouro seguido) só aparece se ainda sobrar gente: precisa de 5+ jogadores.
if (ROBOS + 2 >= 5) {
  await tv.locator('.troca').waitFor({ timeout: 90_000 });
  await print(tv, '08-tv-troca-silaba');
  passo('sílaba trocou depois de 3 explosões seguidas');
}

await tv.locator('.final').waitFor({ timeout: 6 * 60_000 });
await esperar(1200);
await print(tv, '09-tv-final');
await print(ana, '10-aluno-final');
await humanos;
passo(`vencedor: ${await tv.locator('.final h1').textContent()}`);
if (semAcento) passo(`aceitou sem acento: ${semAcento}`);

// Nova partida volta para a sala com todos
await tv.getByTestId('nova-partida').click();
await tv.getByTestId('codigo').waitFor();

robos.forEach((s) => s.disconnect());
await browser.close();
const reais = erros.filter((e) => !/favicon|ERR_CONNECTION_REFUSED/.test(e));
if (reais.length) {
  console.error(reais.join('\n'));
  process.exit(1);
}
passo('ok, sem erros no console');
