# AGENTS.md — TecBomba

Jogo de palavras com bomba para a turma de Informática (2º ano EM). Professor na TV (notebook espelhado, 1366×768) e alunos no
Chromebook (1366×768). Textos em português com acentos. Jogo original: mecânica de "passe a bomba", sem nome, arte ou sons de outro jogo.

## Como funciona
- O professor abre `#professor`: a TV cria a sala e mostra o endereço e o código de 4 dígitos. Ajusta vidas (1–5) e tempo da bomba (6–30 s).
- O aluno abre o site, digita nome e código (ou usa `?sala=1234`). Cada um ganha um avatar diferente (40 combinações) e o site pede tela cheia.
- Na vez do aluno, a TV e todas as telas mostram a sílaba e o que ele está digitando, ao vivo, com a sílaba em destaque.
  O campo já vem focado: é só digitar e apertar Enter. Acento, hífen e espaço não contam (`acucar` vale `açúcar`).
- A bomba estoura: perde 1 vida e **a mesma sílaba** passa para o próximo. Depois de 3 estouros seguidos a sílaba troca e a TV
  mostra 3 exemplos que valiam. Palavra já usada na partida não vale de novo. Sobra um: campeão.

## Arquitetura (quase tudo no navegador, para gastar pouco do Render)
- `shared/banco.ts`: o vocabulário (≈9.600 palavras-base de hardware, redes, sistemas, segurança, programação, suporte, internet etc.,
  das atividades dos repositórios + palavras simples de informática). **Só português**: nada de palavras, marcas ou comandos em inglês
  (o teste confere uma lista); ficam siglas (USB, HD, CPU, HDMI) e verbos aportuguesados (clicar, deletar, escanear).
  Compostas usam `_` (teclado_mecânico) e valem com ou sem espaço. As palavras acrescentadas depois ficam nos grupos `mais_*`,
  no fim de `SUBSTANTIVOS`, para os exemplos da TV continuarem saindo das mais conhecidas.
  Verbos regulares em `VERBOS`, irregulares em `IRREGULARES`.
- `shared/palavras.ts`: gera plurais, femininos e conjugações (≈49.000 formas aceitas), `validar`, `criarSilabas` (só sílabas com ≥30
  palavras de 2 letras ou ≥10 de 3 letras) e `exemplos`. Só o servidor importa este arquivo; o navegador usa `shared/texto.ts`.
- `server/jogo.ts`: regras sem rede, relógio e sorte injetáveis (`tests/jogo.test.ts`).
- `server/index.ts`: Socket.IO sem Express (`/health` no `http`). Um único `estado` por sala para todos (juntado por microtask),
  digitação via `volatile`, tique de 100 ms só para salas em jogo. Sala parada por 20 min desconecta todos (o Render free dorme).

## Telas (`web/src`)
- `Professor.tsx` (TV), `Aluno.tsx`, `Arena.tsx` (roda de avatares, bomba, anel do tempo, seta, sílaba, palavra), `ui.tsx` (logo, tela cheia, final).
- `bomba3d.ts`: bomba viva em Three.js (olhos que seguem a vez, pavio queimando, faíscas, explosão). Sem WebGL vira 💣.
  Pixel ratio ≤ 1,5 e pausa com a aba escondida (Chromebook).
- `Avatar.tsx`: robôs em SVG (10 cores × 4 cabeças, olhos, boca e acessório). `som.ts`: sons sintetizados (Web Audio), sem arquivos.
- `estilo.css`: tema escuro com vidro e neon. Animações só com transform/opacity; `prefers-reduced-motion` desliga.
- `Slides.tsx` (`/slide`): apresentação das regras para a TV (→/espaço avança, ← volta, F tela cheia). Usa a `Arena` com jogadas
  simuladas e as palavras de `slidesDados.ts`, que `tests/slides.test.ts` confere no banco. O build copia `index.html` para `slide/`
  (Pages não tem fallback de SPA). `node scripts/slides.ts` tira print de cada slide e acusa o que passar da tela.

## Verificação
`npm run check && npm test && npm run build`, depois `npm run e2e` com servidor (`npm run dev:server`) e Vite (`npm run dev:web`)
rodando (`ROBOS=30` testa a TV com turma grande). Os prints ficam em `qa-evidence/`.
Para jogar sozinho contra robôs: `node scripts/robos.ts <código> [quantidade] [taxa de acerto]`.
Lista de palavras em PDF (para imprimir ou revisar o banco): `node scripts/palavras-pdf.ts`.
