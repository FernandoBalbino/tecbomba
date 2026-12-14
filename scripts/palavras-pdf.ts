// Gera o PDF com todas as palavras do banco (por assunto + todas as formas aceitas). Usa o Chrome instalado.
// Uso: node scripts/palavras-pdf.ts [saida.pdf]
import { chromium } from 'playwright';
import { ADJETIVOS, SUBSTANTIVOS, TERMOS, VERBOS } from '../shared/banco.ts';
import { conjugar, criarBanco, formasAdjetivo, irregulares, itens, normalizar, plurais } from '../shared/palavras.ts';

const SAIDA = process.argv[2] ?? 'banco-de-palavras.pdf';
const TITULOS: Record<string, string> = {
  hardware: 'Hardware', redes: 'Redes', sistema: 'Sistemas operacionais', software: 'Software e aplicativos',
  seguranca: 'Segurança', programacao: 'Programação', suporte: 'Suporte técnico', internet: 'Internet',
  jogos: 'Jogos', web: 'Web', eletronica: 'Eletrônica', midia: 'Mídia', acoes: 'Ações e tarefas',
  conceitos: 'Conceitos', escritorio: 'Escritório e documentos',
};
// Grupos acrescentados depois (mais_hardware...): mesmo título com "(mais)".
for (const [k, v] of Object.entries({ ...TITULOS })) TITULOS[`mais_${k}`] = `${v} (mais)`;
const ordem = new Intl.Collator('pt-BR').compare;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Mesmo critério do jogo: cada palavra conta uma vez (a primeira lista em que aparece), mínimo 3 letras.
const vistas = new Set<string>();
const formas = new Map<string, string>(); // normalizada → como aparece (com acento)
const grupo = (lista: string[], derivar: (w: string) => string[]) => {
  const out: string[] = [];
  for (const w of lista) {
    const n = normalizar(w);
    if (n.length < 3) continue;
    for (const f of derivar(w)) if (normalizar(f).length >= 3 && !formas.has(normalizar(f))) formas.set(normalizar(f), f);
    if (!vistas.has(n)) (vistas.add(n), out.push(w));
  }
  return out.sort(ordem);
};
const irr = irregulares();
const secoes: [string, string[]][] = [
  ...Object.entries(SUBSTANTIVOS).map(([k, v]) => [TITULOS[k] ?? k, grupo(itens(v), (s) => [s, ...plurais(s)])] as [string, string[]]),
  ['Siglas, marcas e comandos', grupo(itens(TERMOS), (s) => [s])],
  ['Adjetivos', grupo(itens(ADJETIVOS), formasAdjetivo)],
  ['Verbos', grupo([...new Set([...itens(VERBOS), ...irr.keys()])], (v) => irr.get(v) ?? conjugar(v))],
];

const banco = criarBanco();
const totalBases = secoes.reduce((n, [, l]) => n + l.length, 0);
console.assert(totalBases === banco.bases.length, `bases: ${totalBases} ≠ ${banco.bases.length}`);
console.assert(formas.size === banco.aceitas.size, `formas: ${formas.size} ≠ ${banco.aceitas.size}`);
const todas = [...formas.values()].sort(ordem);
const hoje = new Date().toLocaleDateString('pt-BR');

const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>
  @page { size: A4; margin: 14mm 13mm 16mm; }
  body { font: 10pt/1.35 'Segoe UI', Arial, sans-serif; color: #1b1f33; margin: 0; }
  h1 { font-size: 24pt; margin: 0; letter-spacing: -0.02em; } h1 b { color: #d99a00; }
  .sub { color: #5a6180; margin: 4px 0 14px; }
  .resumo { display: flex; gap: 10px; margin-bottom: 12px; }
  .resumo div { flex: 1; border: 1px solid #dfe3f0; border-radius: 8px; padding: 8px 12px; }
  .resumo b { display: block; font-size: 18pt; color: #5b3df5; }
  .nota { background: #f4f6fc; border-radius: 8px; padding: 8px 12px; font-size: 9pt; margin-bottom: 14px; }
  h2 { font-size: 12.5pt; color: #5b3df5; border-bottom: 2px solid #e7e2ff; padding-bottom: 2px; margin: 14px 0 6px; break-after: avoid; }
  h2 small { color: #8a90aa; font-weight: 400; font-size: 9pt; }
  ul { columns: 4; column-gap: 14px; list-style: none; padding: 0; margin: 0; }
  li { break-inside: avoid; }
  .todas { page-break-before: always; }
  .todas ul { columns: 6; font-size: 7.6pt; line-height: 1.25; }
</style>
<h1>Tec<b>Bomba</b> — banco de palavras</h1>
<p class="sub">Todas as palavras que o jogo aceita · gerado em ${hoje}</p>
<div class="resumo">
  <div><b>${totalBases.toLocaleString('pt-BR')}</b>palavras-base</div>
  <div><b>${formas.size.toLocaleString('pt-BR')}</b>formas aceitas (plurais, femininos, verbos conjugados)</div>
  <div><b>${secoes.length}</b>assuntos</div>
</div>
<p class="nota">O jogo não liga para acento, hífen ou espaço: <i>acucar</i> vale <i>açúcar</i> e <i>placamae</i> vale <i>placa-mãe</i>.
Palavras com menos de 3 letras não valem. Além da forma listada, valem os plurais, os femininos dos adjetivos e as conjugações
dos verbos (<i>pesquisei</i>, <i>digitou</i>, <i>clicando</i>…) — a lista completa está no fim.</p>
${secoes.map(([t, l]) => `<h2>${t} <small>${l.length}</small></h2><ul>${l.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>`).join('\n')}
<section class="todas"><h2>Todas as formas aceitas <small>${todas.length.toLocaleString('pt-BR')}</small></h2>
<ul>${todas.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></section>
</html>`;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const page = await browser.newPage();
await page.setContent(html);
await page.pdf({
  path: SAIDA, format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
  footerTemplate: '<div style="font:8px Arial;color:#8a90aa;width:100%;text-align:center">TecBomba · <span class="pageNumber"></span>/<span class="totalPages"></span></div>',
  margin: { top: '14mm', bottom: '16mm', left: '13mm', right: '13mm' },
});
await browser.close();
console.log(`${SAIDA}: ${totalBases} bases, ${formas.size} formas`);
