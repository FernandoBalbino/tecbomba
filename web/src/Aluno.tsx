// Tela do aluno (Chromebook): entra com nome + código, joga em tela cheia. Na vez dele o campo já fica pronto
// (foco automático e qualquer tecla cai no campo), e cada letra aparece na TV e na tela dos colegas.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MAX_NOME, MAX_TEXTO } from '../../shared/regras.ts';
import { Arena, useRelogio } from './Arena.tsx';
import { esquecer, guardar, lembrar, pedir, socket, useConexao, useSala } from './net.ts';
import { liberarSom, som } from './som.ts';
import { Coracoes, Final, Logo, pedirTelaCheia, TravaTelaCheia } from './ui.tsx';
import { Avatar } from './Avatar.tsx';

type Sessao = { code: string; token: string };
const conectar = () => new Promise<void>((ok) => (socket.connected ? ok() : (socket.once('connect', () => ok()), socket.connect())));

export function Aluno() {
  const { estado, digitando, erro, setErro } = useSala();
  const { online, demorando } = useConexao();
  const relogio = useRelogio(estado);
  const [eu, setEu] = useState<string | null>(null);
  const [tela, setTela] = useState<'form' | 'entrando' | 'sala'>(lembrar<Sessao>('aluno') ? 'entrando' : 'form');
  const [msg, setMsg] = useState('');
  const [nome, setNome] = useState(lembrar<string>('nome') ?? '');
  const [code, setCode] = useState(new URLSearchParams(location.search).get('sala') ?? '');
  const [texto, setTexto] = useState('');
  const [parado, setParado] = useState(false);
  const enviando = useRef(false);
  const campo = useRef<HTMLInputElement>(null);

  // Volta sozinho para a sala (recarregou a página, caiu a rede, servidor reiniciou)
  useEffect(() => {
    const retomar = async () => {
      const s = lembrar<Sessao>('aluno');
      if (!s) return;
      const r = await pedir('aluno:retomar', s);
      if (r.ok) {
        setEu(r.id);
        setTela('sala');
      } else {
        esquecer('aluno');
        setEu(null);
        setTela('form');
      }
    };
    const removido = () => {
      esquecer('aluno');
      setEu(null);
      setTela('form');
      setMsg('O professor tirou você da sala.');
    };
    const ocioso = () => setParado(true);
    socket.on('connect', retomar);
    socket.on('removido', removido);
    socket.on('ocioso', ocioso);
    if (lembrar('aluno')) socket.connect();
    return () => {
      socket.off('connect', retomar);
      socket.off('removido', removido);
      socket.off('ocioso', ocioso);
    };
  }, []);

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    pedirTelaCheia();
    liberarSom();
    setMsg('');
    setTela('entrando');
    guardar('nome', nome.trim());
    await conectar();
    const r = await pedir('aluno:entrar', { code: code.trim(), nome });
    if (r.ok) {
      guardar('aluno', { code: code.trim(), token: r.token });
      setEu(r.id);
      setTela('sala');
    } else {
      setTela('form');
      setMsg(r.error);
    }
  };

  const minhaVez = !!eu && estado?.fase === 'jogo' && estado.turno?.id === eu;
  const vezRef = useRef(minhaVez);
  vezRef.current = minhaVez;

  // Começou a minha vez: limpa, foca e avisa
  const seq = estado?.evento?.seq;
  useEffect(() => {
    if (!minhaVez) return;
    setTexto('');
    campo.current?.focus();
    som.vez();
  }, [minhaVez, seq]);

  // Qualquer tecla na minha vez vai para o campo, mesmo se o foco estiver em outro lugar
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (!vezRef.current || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.activeElement !== campo.current && (e.key.length === 1 || e.key === 'Backspace')) campo.current?.focus();
    };
    addEventListener('keydown', tecla, true);
    return () => removeEventListener('keydown', tecla, true);
  }, []);

  const digitar = (v: string) => {
    const t = v.slice(0, MAX_TEXTO);
    setTexto(t);
    socket.emit('aluno:digitar', { texto: t });
  };
  const enviar = async () => {
    if (!texto.trim() || enviando.current || !eu) return;
    enviando.current = true;
    const r = await pedir('aluno:palavra', { texto });
    enviando.current = false;
    if (!r.ok) setErro({ id: eu, texto, motivo: 'motivo' in r ? r.motivo : '', seq: Date.now() });
  };

  if (tela !== 'sala' || !estado) {
    return (
      <main className="tela entrada">
        <div className="fundo-brilho" aria-hidden="true" />
        <form className="cartao-entrada" onSubmit={entrar}>
          <Logo />
          <p className="sub">Digite uma palavra de informática com as letras da vez antes que a bomba estoure.</p>
          <label>
            Seu nome
            <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={MAX_NOME} autoComplete="off" required minLength={2} autoFocus={!nome} placeholder="Como a turma te chama" />
          </label>
          <label>
            Código da sala
            <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={4} required minLength={4} autoFocus={!!nome} placeholder="Está na TV" className="codigo" />
          </label>
          <button className="btn primario grande" disabled={tela === 'entrando'}>
            {tela === 'entrando' ? (demorando ? 'Acordando o servidor…' : 'Entrando…') : 'Entrar e jogar'}
          </button>
          {msg && <p className="erro-msg" role="alert">{msg}</p>}
          <a className="link" href="#professor">Sou o professor</a>
        </form>
      </main>
    );
  }

  const euJ = estado.jogadores.find((j) => j.id === eu);
  const vez = estado.jogadores.find((j) => j.id === estado.turno?.id);
  const status =
    estado.fase === 'espera' ? <>Você está na sala <b>{estado.code}</b>. Espere o professor começar!</>
      : estado.fase === 'fim' ? <>Fim de jogo!</>
        : !euJ?.naPartida ? <>A partida já começou. Você entra na próxima.</>
          : euJ.vidas <= 0 ? <>Você explodiu! Assista e torça até o fim.</>
            : minhaVez ? <span className="sua-vez">SUA VEZ! Digite e aperte Enter</span>
              : <>Vez de <b>{vez?.nome ?? '…'}</b></>;

  const topo = (
    <header className="topo">
      <Logo />
      <div className="status" aria-live="polite">{status}</div>
      {euJ && (
        <div className="eu-cartao">
          <Avatar i={euJ.avatar} className="mini" />
          <span>{euJ.nome}</span>
          {estado.fase !== 'espera' && <Coracoes vidas={euJ.vidas} total={estado.config.vidas} />}
        </div>
      )}
    </header>
  );

  return (
    <main className={`tela aluno${minhaVez ? ' minha-vez' : ''}`}>
      <Arena
        estado={estado}
        relogio={relogio}
        meuId={eu ?? undefined}
        digitando={digitando}
        erro={erro}
        topo={topo}
        centro={estado.fase === 'espera' && euJ ? (
          <div className="cartao-espera">
            <Avatar i={euJ.avatar} className="grande" />
            <b>{euJ.nome}</b>
            <span>Esse é você! A turma aparece em volta da bomba.</span>
          </div>
        ) : undefined}
        campo={minhaVez ? (
          <input
            ref={campo}
            className="campo"
            value={texto}
            onChange={(e) => digitar(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), void enviar())}
            maxLength={MAX_TEXTO}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
            aria-label={`Sua vez: palavra com ${estado.turno?.silaba.toUpperCase()}`}
            data-testid="campo"
          />
        ) : undefined}
      />
      {estado.fase === 'fim' && <Final estado={estado} meuId={eu ?? undefined} />}
      <TravaTelaCheia />
      {(!online || parado) && (
        <div className="faixa-erro" role="alert">
          {parado ? <>A sala ficou parada. <button className="btn" onClick={() => (setParado(false), socket.connect())}>Continuar</button></> : 'Reconectando…'}
        </div>
      )}
    </main>
  );
}
