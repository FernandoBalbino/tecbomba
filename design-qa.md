# Design QA — TecBomba

Verificado com `npm run e2e` (Chrome, TV 1366×768, dois alunos em Chromebook 1366×768 e 20 robôs = 22 jogadores).
Prints em `qa-evidence/`.

| Tela | Print | Conferido |
| --- | --- | --- |
| Sala de espera (TV) | `01` | Endereço e código gigantes, ajustes de vidas e tempo, 22 avatares diferentes na roda sem se sobrepor |
| Sala de espera (aluno) | `02` | Avatar do aluno, "Espere o professor começar", tela cheia |
| Começo | `03` | "Preparar!", bomba no centro, anel do tempo cheio, seta apontando para quem tem a vez |
| Aluno digitando (TV) | `04` | Letras chegando ao vivo na caixa do centro e no balão sobre o avatar; a sílaba fica em amarelo sublinhado |
| Sua vez (aluno) | `05` | Borda dourada, "SUA VEZ!", campo já focado (o e2e digita sem clicar) |
| Outro aluno assistindo | `06` | Vê o que o colega digita em tempo real |
| Meio do jogo | `07` | Anel muda de verde para vermelho, corações, avatar ferido, +1 no acerto |
| Troca de sílaba | `08` | Depois de 3 estouros seguidos: aviso na faixa do topo com 3 palavras que valiam |
| Final (TV / aluno) | `09`, `10` | Coroa, confete, destaques (mais palavras, maior palavra), classificação; aluno vê a própria posição |

Checklist: sem erros no console (o e2e falha se houver); palavra sem acento aceita (o e2e digita sempre sem acento);
avatares únicos (o e2e confere); a bomba 3D pausa com a aba escondida e usa pixel ratio ≤ 1,5; a explosão fica dentro do
canvas; animações só com `transform`/`opacity`; `prefers-reduced-motion` desliga o movimento; janela estreita quebra a barra do topo.
