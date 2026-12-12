// Tira print de cada slide em 1366×768 (Chromebook/TV) e 1920×1080 e falha se algum bloco passar da tela.
// Uso (Vite rodando): node scripts/slides.ts     Em produção: E2E_URL=https://fernandobalbino.github.io/tecbomba/ node scripts/slides.ts
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const URL = (process.env.E2E_URL ?? 'http://localhost:5173/tecbomba/') + 'slide/';
const OUT = process.env.OUT ?? 'qa-evidence/slides';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const erros: string[] = [];
for (const [w, h] of [[1366, 768], [1920, 1080]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(URL + '#1');
  const total = await page.locator('.sl-pontos button').count();
  for (let i = 1; i <= total; i++) {
    await page.waitForTimeout(i === 1 ? 1500 : 2600); // deixa as palavras entrarem e a roda andar
    const fora = await page.evaluate(([W, H]) =>
      [...document.querySelectorAll('.sl-titulo, .sl-palavra, .sl-cartao, .sl-tv, .sl-note, .sl-legenda, .sl-capa, .jog, .final-cartao')]
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)
        .map(({ el }) => el.className + ': ' + el.textContent?.slice(0, 30)), [w, h]);
    if (fora.length) erros.push(`${w}x${h} slide ${i}: ${fora.join(' | ')}`);
    await page.screenshot({ path: `${OUT}/${w}-${String(i).padStart(2, '0')}.png` });
    await page.keyboard.press('ArrowRight');
  }
  await page.close();
}
await browser.close();
if (erros.length) {
  console.error(erros.join('\n'));
  process.exit(1);
}
console.log(`ok: slides cabem em 1366×768 e 1920×1080 (prints em ${OUT})`);
