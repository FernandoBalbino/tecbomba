import { useEffect, useState } from 'react';
import type { Estado, JogadorPub } from '../../shared/protocolo.ts';
import { Avatar } from './Avatar.tsx';

export function Logo() {
  return (
    <div className="logo" aria-label="TecBomba">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="18" cy="23" r="14" fill="#1d2232" stroke="#3a4360" strokeWidth="1.5" />
        <rect x="14" y="5" width="9" height="6" rx="2" fill="#9aa4b6" />
        <path d="M20 5c2-4 8-4 10 0" stroke="#d9c49b" strokeWidth="2" fill="none" />
        <circle cx="31" cy="5" r="3.2" fill="#ffb020" />
        <circle cx="13.5" cy="22" r="3" fill="#fff" /><circle cx="22.5" cy="22" r="3" fill="#fff" />
        <circle cx="14" cy="22.5" r="1.4" fill="#0a0c12" /><circle cx="23" cy="22.5" r="1.4" fill="#0a0c12" />
      </svg>
      <span>Tec<b>Bomba</b></span>
    </div>
  );
}

export const emTelaCheia = () =>
  !!document.fullscreenElement || (innerHeight >= screen.height - 2 && innerWidth >= screen.width - 2);

export function pedirTelaCheia() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
}

export function useTelaCheia() {
  const [cheia, setCheia] = useState(emTelaCheia);
  useEffect(() => {
    const v = () => setCheia(emTelaCheia());
    document.addEventListener('fullscreenchange', v);
    addEventListener('resize', v);
    return () => {
      document.removeEventListener('fullscreenchange', v);
      removeEventListener('resize', v);
    };
  }, []);
  return cheia;
}

/** Aluno fora da tela cheia: a tela trava até voltar (o navegador exige um clique para entrar em tela cheia). */
export function TravaTelaCheia() {
  const cheia = useTelaCheia();
  if (cheia) return null;
  return (
    <div className="trava" role="dialog" aria-modal="true" aria-labelledby="trava-titulo">
      <div className="trava-cartao">
        <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18V6h12M30 6h12v12M42 30v12H30M18 42H6V30" /></svg>
        <h2 id="trava-titulo">O jogo é em tela cheia</h2>
        <p>Clique no botão para voltar. Sua vez não espera!</p>
        <button className="btn grande" onClick={pedirTelaCheia} autoFocus>Voltar para a tela cheia</button>
      </div>
    </div>
  );
}

export function Coracoes({ vidas, total }: { vidas: number; total: number }) {
  return (
    <span className="coracoes" aria-label={`${vidas} de ${total} vidas`}>
      {Array.from({ length: total }, (_, k) => <i key={k} className={k < vidas ? 'cheio' : ''} />)}
    </span>
  );
}

/** Classificação: vencedor, depois quem explodiu por último; empate pelas palavras. */
export function classificar(estado: Estado): JogadorPub[] {
  const peso = (j: JogadorPub) => (j.id === estado.vencedor ? 2e9 : j.saiuEm || 1e9);
  return estado.jogadores.filter((j) => j.naPartida).sort((a, b) => peso(b) - peso(a) || b.palavras - a.palavras);
}

const CONFETE = ['#ffcc4d', '#7c5cff', '#00d4ff', '#2ee59d', '#ff4d6d', '#ff9f43'];

export function Final({ estado, meuId, acoes }: { estado: Estado; meuId?: string; acoes?: React.ReactNode }) {
  const ranking = classificar(estado);
  const campeao = ranking[0]?.id === estado.vencedor ? ranking[0] : undefined;
  const maisPalavras = [...ranking].sort((a, b) => b.palavras - a.palavras)[0];
  const maior = [...ranking].filter((j) => j.maior).sort((a, b) => b.maior.length - a.maior.length)[0];
  const meuLugar = meuId ? ranking.findIndex((j) => j.id === meuId) + 1 : 0;
  return (
    <div className="final" role="dialog" aria-labelledby="final-titulo">
      <div className="confete" aria-hidden="true">
        {Array.from({ length: 36 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, background: CONFETE[i % CONFETE.length], animationDelay: `${(i % 9) * 0.22}s`, animationDuration: `${2.6 + (i % 5) * 0.35}s` }} />
        ))}
      </div>
      <div className="final-cartao">
        {campeao ? (
          <>
            <div className="final-coroa" aria-hidden="true">👑</div>
            <Avatar i={campeao.avatar} className="final-avatar" />
            <h1 id="final-titulo">{campeao.nome} venceu!</h1>
          </>
        ) : <h1 id="final-titulo">Fim de jogo!</h1>}
        {meuLugar > 0 && <p className="final-eu">Você ficou em {meuLugar}º lugar</p>}
        <div className="final-destaques">
          {maisPalavras && maisPalavras.palavras > 0 && (
            <div><span>Mais palavras</span><b>{maisPalavras.nome}</b><small>{maisPalavras.palavras} {maisPalavras.palavras === 1 ? 'palavra' : 'palavras'}</small></div>
          )}
          {maior && <div><span>Maior palavra</span><b>{maior.maior}</b><small>{maior.nome}</small></div>}
          <div><span>Palavras usadas</span><b>{estado.usadas}</b><small>pela turma</small></div>
        </div>
        <ol className="final-lista">
          {ranking.slice(0, 8).map((j, k) => (
            <li key={j.id} className={j.id === meuId ? 'eu' : ''}>
              <span className="pos">{k + 1}º</span>
              <Avatar i={j.avatar} className="mini" />
              <span className="nome">{j.nome}</span>
              <span className="pts">{j.palavras} {j.palavras === 1 ? 'palavra' : 'palavras'}</span>
            </li>
          ))}
        </ol>
        {acoes}
      </div>
    </div>
  );
}
