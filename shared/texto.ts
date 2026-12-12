// Comparação sem acento, maiúscula, hífen ou espaço. Fica separado para o navegador não carregar o banco inteiro.

/** "Açúcar" → "acucar"; "Wi-Fi" → "wifi"; "placa de vídeo" → "placadevideo". */
export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export type Motivo = 'curta' | 'sem-silaba' | 'nao-existe' | 'usada';
export const MOTIVO_TEXTO: Record<Motivo, string> = {
  curta: 'Palavra curta demais',
  'sem-silaba': 'Faltam as letras da vez',
  'nao-existe': 'Não está no banco de informática',
  usada: 'Essa já foi usada',
};
