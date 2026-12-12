// Palavras dos slides (/slide). `tests/slides.test.ts` confere no banco: toda palavra daqui vale (ou não vale) de verdade.

/** Letras da vez e palavras do banco que valem com elas. */
export const EXEMPLOS: { silaba: string; palavras: string[] }[] = [
  { silaba: 'pu', palavras: ['computador', 'computação', 'microcomputador', 'supercomputador', 'publicar', 'publicação', 'publicidade', 'público', 'pulseira', 'ampulheta', 'depurador', 'cpu'] },
  { silaba: 'tec', palavras: ['teclado', 'tecla', 'teclar', 'técnico', 'técnica', 'tecnologia', 'tecnológico', 'biblioteca', 'proteção', 'detector', 'detecção', 'antecipar'] },
  { silaba: 'con', palavras: ['conector', 'conexão', 'controle', 'console', 'configuração', 'contato', 'contador', 'consulta', 'conserto', 'desconexão', 'videoconferência', 'congelamento'] },
  { silaba: 'dor', palavras: ['computador', 'processador', 'carregador', 'roteador', 'servidor', 'navegador', 'gravador', 'adaptador', 'ventilador', 'estabilizador', 'provedor', 'administrador'] },
];

/** Como está no banco → como o aluno pode digitar. */
export const SEM_ACENTO: [string, string][] = [['conexão', 'conexao'], ['memória', 'memoria'], ['técnico', 'tecnico'], ['configuração', 'configuracao']];
export const SEM_ESPACO: [string, string][] = [['teclado mecânico', 'tecladomecanico'], ['placa de vídeo', 'placadevideo'], ['placa-mãe', 'placamae'], ['caixa de som', 'caixadesom']];
export const TAMBEM_VALE: [string, string][] = [['cabo', 'cabos'], ['roteador', 'roteadores'], ['digitar', 'digitei'], ['clicar', 'cliquei'], ['imprimir', 'imprimindo'], ['teclado', 'TECLADO']];

/** Com as letras PU na tela: o que não vale e por quê. */
export const NAO_VALE: { texto: string; motivo: 'nao-existe' | 'usada' | 'sem-silaba' | 'curta'; rotulo: string }[] = [
  { texto: 'pudim', motivo: 'nao-existe', rotulo: 'Não é de informática' },
  { texto: 'input', motivo: 'nao-existe', rotulo: 'Inglês não vale' },
  { texto: 'computador', motivo: 'usada', rotulo: 'Já foi usada' },
  { texto: 'roteador', motivo: 'sem-silaba', rotulo: 'Não tem PU' },
  { texto: 'pu', motivo: 'curta', rotulo: 'Só as letras' },
];

/** Demonstração ao vivo: quem joga, letras da vez e o que digita (sem acento, de propósito). */
export const DEMO_ACERTOS: [string, string, string][] = [
  ['Ana', 'pu', 'computador'], ['Bruno', 'tec', 'teclado'], ['Carla', 'con', 'conexao'],
  ['Davi', 'dor', 'roteador'], ['Eva', 'ca', 'placa de video'], ['Felipe', 're', 'rede'],
];
export const DEMO_ESTOURO = { silaba: 'gem', exemplos: ['mensagem', 'imagem', 'engrenagem'], nova: 'rot', acerto: 'roteador' };
