# TecBomba 💣

Jogo de palavras em tempo real para a aula de Informática: a bomba passa de aluno em aluno e cada um precisa digitar uma palavra
da área (hardware, redes, sistemas, segurança, programação, suporte…) que contenha as letras sorteadas antes de ela estourar.

- **Professor (TV):** https://fernandobalbino.github.io/tecbomba/#professor
- **Slides para explicar as regras:** https://fernandobalbino.github.io/tecbomba/slide/ (→ avança, ← volta, F tela cheia)
- **Alunos:** https://fernandobalbino.github.io/tecbomba/ (nome + código da TV)

## Na aula
1. Abra o link do professor no notebook espelhado na TV. Escolha vidas e tempo da bomba.
2. Os alunos entram com nome e código. Quando todos aparecerem na roda, clique em **Começar**.
3. O primeiro acesso do dia pode levar até 1 minuto: o servidor gratuito acorda.

## Desenvolvimento
```bash
npm install
npm run dev:server   # Socket.IO em http://localhost:3000
npm run dev:web      # http://localhost:5173/tecbomba/
npm run check && npm test && npm run build
npm run e2e          # partida completa com 2 alunos no navegador e 20 robôs
node scripts/robos.ts 1234 8   # coloca 8 robôs na sala 1234
```

Telas no GitHub Pages (Actions), servidor no Render (`render.yaml`). Detalhes em `AGENTS.md`.
