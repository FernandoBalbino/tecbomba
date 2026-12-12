// Tela do professor = TV da sala. Cria a sala, mostra o código, ajusta vidas e tempo, começa e acompanha a partida.
import { useCallback, useEffect, useState } from 'react';
import type { AcaoProf, JogadorPub } from '../../shared/protocolo.ts';
import { TEMPOS, VIDAS } from '../../shared/regras.ts';
import { Arena, useRelogio } from './Arena.tsx';
import { esquecer, guardar, lembrar, pedir, socket, useConexao, useSala } from './net.ts';
import { alternarSom, liberarSom, somLigado } from './som.ts';
import { Final, Logo, pedirTelaCheia, useTelaCheia } from './ui.tsx';

const ENDERECO = `${location.host}${import.meta.env.BASE_URL}`.replace(/\/$/, '');

export function Professor() {
  const { estado, digitando, erro } = useSala();
  const { online, demorando } = useConexao();
  const relogio = useRelogio(estado);
  const cheia = useTelaCheia();
  const [msg, setMsg] = useState('');
  const [somOn, setSomOn] = useState(somLigado());

  useEffect(() => {
    const entrar = async () => {
      const salvo = lembrar<{ code: string; token: string }>('prof');
      if (salvo) {
        const r = await pedir('prof:retomar', salvo);
        if (r.ok) return;
      }
      const r = await pedir('prof:criar', { config: lembrar('config') ?? undefined });
      if (r.ok) guardar('prof', { code: r.code, token: r.token });
      else setMsg(r.error);
    };
    socket.on('connect', entrar);
    socket.connect();
    return () => {
      socket.off('connect', entrar);
    };
  }, []);

  const acao = useCallback(async (a: AcaoProf) => {
    liberarSom();
    const r = await pedir('prof:acao', a);
    setMsg(r.ok ? '' : r.error);
  }, []);
  const config = (c: Partial<{ vidas: number; tempo: number }>) => {
    if (!estado) return;
    guardar('config', { ...estado.config, ...c });
    void acao({ acao: 'config', config: c });
  };
  const remover = useCallback((j: JogadorPub) => {
    if (confirm(`Tirar ${j.nome} da sala?`)) void acao({ acao: 'remover', id: j.id });
  }, [acao]);
  const novaSala = () => {
    if (!confirm('Criar uma sala nova? A turma vai precisar entrar com o código novo.')) return;
    esquecer('prof');
    location.reload();
  };

  if (!estado) {
    return (
      <div className="carregando">
        <Logo />
        <p>{demorando ? 'Acordando o servidor (até 1 minuto na primeira vez do dia)…' : 'Criando a sala…'}</p>
        <div className="pontinhos" aria-hidden="true"><i /><i /><i /></div>
        {msg && <p className="erro-msg">{msg}</p>}
      </div>
    );
  }

  const presentes = estado.jogadores.filter((j) => j.online).length;
  const botoesTv = (
    <>
      <button className="btn icone" onClick={() => setSomOn(alternarSom())} aria-label={somOn ? 'Desligar som' : 'Ligar som'} title="Som">
        {somOn ? '🔊' : '🔇'}
      </button>
      {!cheia && <button className="btn icone" onClick={pedirTelaCheia} aria-label="Tela cheia" title="Tela cheia">⛶</button>}
    </>
  );

  const topo = (
    <header className="topo">
      <Logo />
      {estado.fase === 'espera' ? (
        <div className="ajustes">
          <div className="ajuste">
            <span>Vidas</span>
            <button className="btn icone" onClick={() => config({ vidas: estado.config.vidas - 1 })} disabled={estado.config.vidas <= VIDAS.min} aria-label="Menos vidas">−</button>
            <b className="ajuste-valor" data-testid="vidas">{estado.config.vidas} <i className="coracao" /></b>
            <button className="btn icone" onClick={() => config({ vidas: estado.config.vidas + 1 })} disabled={estado.config.vidas >= VIDAS.max} aria-label="Mais vidas">+</button>
          </div>
          <div className="ajuste">
            <span>Bomba</span>
            <div className="chips" role="radiogroup" aria-label="Tempo da bomba em segundos">
              {TEMPOS.map((t) => (
                <button key={t} role="radio" aria-checked={estado.config.tempo === t} className={`chip${estado.config.tempo === t ? ' on' : ''}`} onClick={() => config({ tempo: t })}>
                  {t}s
                </button>
              ))}
            </div>
          </div>
          <button className="btn primario" onClick={() => acao({ acao: 'comecar' })} disabled={!presentes} data-testid="comecar">
            Começar ▸
          </button>
          {botoesTv}
        </div>
      ) : (
        <div className="ajustes">
          <span className="sala-mini">Sala <b>{estado.code}</b></span>
          {botoesTv}
          {estado.fase === 'jogo' && <button className="btn" onClick={() => confirm('Encerrar a partida?') && acao({ acao: 'encerrar' })}>Encerrar</button>}
        </div>
      )}
    </header>
  );

  const cartaoSala = (
    <div className="cartao-sala">
      <span className="cs-rotulo">Entre no site</span>
      <span className="cs-url">{ENDERECO}</span>
      <span className="cs-rotulo">e digite o código</span>
      <span className="cs-codigo" data-testid="codigo">{estado.code}</span>
      <span className="cs-conta">
        {estado.jogadores.length ? `${estado.jogadores.length} ${estado.jogadores.length === 1 ? 'aluno entrou' : 'alunos entraram'}` : 'Esperando a turma…'}
      </span>
      <button className="link" onClick={novaSala}>Criar sala nova</button>
    </div>
  );

  return (
    <main className="tela tv">
      <Arena
        estado={estado}
        relogio={relogio}
        digitando={digitando}
        erro={erro}
        topo={topo}
        centro={estado.fase === 'espera' ? cartaoSala : undefined}
        aoRemover={estado.fase !== 'fim' ? remover : undefined}
        sons
      />
      {estado.fase === 'fim' && (
        <Final estado={estado} acoes={<button className="btn primario grande" onClick={() => acao({ acao: 'encerrar' })} data-testid="nova-partida">Nova partida</button>} />
      )}
      {(msg || !online) && <div className="faixa-erro" role="alert">{!online ? 'Reconectando ao servidor…' : msg}</div>}
    </main>
  );
}
