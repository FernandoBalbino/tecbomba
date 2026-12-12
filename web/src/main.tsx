import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Aluno } from './Aluno.tsx';
import { Professor } from './Professor.tsx';
import './estilo.css';

// #professor = TV do professor; qualquer outro endereço = tela do aluno.
createRoot(document.getElementById('root')!).render(
  <StrictMode>{location.hash === '#professor' ? <Professor /> : <Aluno />}</StrictMode>,
);
addEventListener('hashchange', () => location.reload());
