// Transforma o banco (banco.ts) em: formas aceitas (sem acento), palavras-base (para exemplos) e sílabas sorteáveis.
// Roda no servidor (valida a palavra) e nos testes/robôs. O navegador não precisa do banco: os exemplos chegam prontos.
import { ADJETIVOS, IRREGULARES, SUBSTANTIVOS, TERMOS, VERBOS } from './banco.ts';
import { normalizar, type Motivo } from './texto.ts';

export { MOTIVO_TEXTO, normalizar, type Motivo } from './texto.ts';

export const itens = (txt: string) => txt.split(/\s+/).filter(Boolean).map((w) => w.replace(/_/g, ' ').toLowerCase());

// ---------- plural ----------
function pluralPalavra(w: string): string[] {
  if (/(s|x)$/.test(w)) return [];
  if (/ão$/.test(w)) return [w.slice(0, -2) + 'ões', w + 's'];
  if (/m$/.test(w)) return [w.slice(0, -1) + 'ns'];
  if (/[rz]$/.test(w)) return [w + 'es', w + 's'];
  if (/[aeou]l$/.test(w)) return [w.slice(0, -1) + 'is', w + 's'];
  if (/il$/.test(w)) return [w.slice(0, -1) + 's', w.slice(0, -2) + 'eis', w + 's'];
  return [w + 's'];
}

/** Plurais de palavra simples ou composta (primeira palavra, última, ou todas). */
export function plurais(termo: string): string[] {
  const partes = termo.split(/([ -])/); // mantém separadores
  const idx = partes.map((p, i) => (/^[ -]$/.test(p) ? -1 : i)).filter((i) => i >= 0);
  if (idx.length === 1) return pluralPalavra(termo);
  const troca = (quais: number[]) => {
    const out = [[...partes]];
    for (const i of quais) {
      const pl = pluralPalavra(partes[i]);
      if (!pl.length) continue;
      const novos: string[][] = [];
      for (const o of out) for (const p of pl) novos.push(Object.assign([...o], { [i]: p }));
      out.splice(0, out.length, ...novos);
    }
    return out.map((o) => o.join(''));
  };
  const naoDe = idx.filter((i) => !/^(de|da|do|das|dos|e|a|o|em)$/.test(partes[i]));
  return [...troca([idx[0]]), ...troca([idx[idx.length - 1]]), ...troca(naoDe)];
}

// ---------- adjetivos ----------
export function formasAdjetivo(a: string): string[] {
  const fem = /o$/.test(a) ? [a.slice(0, -1) + 'a'] : [];
  return [a, ...fem, ...[a, ...fem].flatMap(plurais)];
}

// ---------- verbos regulares ----------
/** Formas mais usadas de um verbo regular: digitar → digitando, digitado(s/a/as), digita, digitam, digitou, digitei, digite... */
export function conjugar(inf: string): string[] {
  const t = inf.slice(-2);
  const r = inf.slice(0, -2);
  const f = [inf];
  if (t === 'ar') {
    const ear = r.endsWith('e'); // bloquear → bloqueia
    const subj = r.endsWith('c') ? r.slice(0, -1) + 'qu' : r.endsWith('g') ? r + 'u' : r.endsWith('ç') ? r.slice(0, -1) + 'c' : r;
    f.push(r + 'ando', r + 'ado', r + 'ada', r + 'ados', r + 'adas', r + 'amos', r + 'ou', r + 'aram', r + 'ava', r + 'avam');
    f.push(ear ? r + 'ia' : r + 'a', ear ? r + 'iam' : r + 'am', ear ? r + 'io' : r + 'o');
    f.push(ear ? r + 'ie' : subj + 'e', ear ? r + 'iem' : subj + 'em', subj + 'ei');
  } else {
    const er = t === 'er';
    const uir = !er && r.endsWith('u'); // excluir → exclui, excluem
    const sub = r.endsWith('g') ? r.slice(0, -1) + 'j' : r.endsWith('c') ? r.slice(0, -1) + 'ç' : r;
    const v = er ? 'e' : 'i';
    f.push(r + v + 'ndo', r + 'ido', r + 'ida', r + 'idos', r + 'idas', r + v + 'mos', r + (er ? 'eu' : 'iu'), r + v + 'ram');
    f.push(r + 'ia', r + 'iam', r + 'i', sub + 'o', sub + 'a', sub + 'am');
    f.push(uir ? r + 'i' : r + 'e', r + 'em');
  }
  return f;
}

export function irregulares(): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const linha of IRREGULARES.split('\n')) {
    const [inf, resto] = linha.split(':');
    if (!resto) continue;
    m.set(inf.trim(), [inf.trim(), ...itens(resto)]);
  }
  return m;
}

// ---------- banco ----------
export interface Banco {
  /** Formas aceitas, já normalizadas. */
  aceitas: Set<string>;
  /** Palavras-base como aparecem na TV (com acento), na ordem do banco: as conhecidas primeiro. */
  bases: string[];
  /** `bases` normalizadas (mesmo índice). */
  basesNorm: string[];
}

export function criarBanco(): Banco {
  const aceitas = new Set<string>();
  const bases: string[] = [];
  const vistas = new Set<string>();
  const base = (b: string, formas: string[]) => {
    const n = normalizar(b);
    if (n.length < 3) return;
    if (!vistas.has(n)) {
      vistas.add(n);
      bases.push(b);
    }
    for (const f of formas) {
      const fn = normalizar(f);
      if (fn.length >= 3) aceitas.add(fn);
    }
  };
  const irr = irregulares();
  for (const grupo of Object.values(SUBSTANTIVOS)) for (const s of itens(grupo)) base(s, [s, ...plurais(s)]);
  for (const s of itens(TERMOS)) base(s, [s]);
  for (const a of itens(ADJETIVOS)) base(a, formasAdjetivo(a));
  for (const v of new Set([...itens(VERBOS), ...irr.keys()])) base(v, irr.get(v) ?? conjugar(v));
  return { aceitas, bases, basesNorm: bases.map(normalizar) };
}

// ---------- sílabas ----------
export interface Silaba {
  s: string;
  /** Quantas palavras-base contêm a sílaba. */
  total: number;
}

/** Sílabas (2 ou 3 letras) que aparecem em palavras-base suficientes para ninguém ficar sem saída. */
export function criarSilabas(banco: Banco, min2: number, min3: number): Silaba[] {
  const cont = new Map<string, number>();
  banco.bases.forEach((b, i) => {
    if (b.includes(' ')) return; // termo composto: "placa de vídeo" não vale para sílaba "dev"
    const n = banco.basesNorm[i];
    if (/[0-9]/.test(n)) return;
    const vistas = new Set<string>();
    for (const tam of [2, 3]) for (let k = 0; k + tam <= n.length; k++) vistas.add(n.slice(k, k + tam));
    for (const s of vistas) cont.set(s, (cont.get(s) ?? 0) + 1);
  });
  return [...cont]
    .filter(([s, c]) => c >= (s.length === 2 ? min2 : min3))
    .map(([s, total]) => ({ s, total }))
    .sort((a, b) => b.total - a.total);
}

// ---------- jogada ----------
export function validar(banco: Banco, texto: string, silaba: string, usadas: Set<string>):
  { ok: true; norm: string } | { ok: false; motivo: Motivo } {
  const norm = normalizar(texto);
  if (norm.length < 3 || norm === silaba) return { ok: false, motivo: 'curta' };
  if (!norm.includes(silaba)) return { ok: false, motivo: 'sem-silaba' };
  if (!banco.aceitas.has(norm)) return { ok: false, motivo: 'nao-existe' };
  if (usadas.has(norm)) return { ok: false, motivo: 'usada' };
  return { ok: true, norm };
}

/** Até `n` palavras-base com a sílaba, puxando das mais conhecidas (começo do banco) com um pouco de sorte. */
export function exemplos(banco: Banco, silaba: string, n: number, usadas = new Set<string>(), sorte = Math.random): string[] {
  const achadas: string[] = [];
  banco.bases.forEach((b, i) => {
    const bn = banco.basesNorm[i];
    if (achadas.length < 14 && !b.includes(' ') && bn.includes(silaba) && !usadas.has(bn)) achadas.push(b);
  });
  for (let i = achadas.length - 1; i > 0; i--) {
    const j = Math.floor(sorte() * (i + 1));
    [achadas[i], achadas[j]] = [achadas[j], achadas[i]];
  }
  return achadas.slice(0, n);
}
