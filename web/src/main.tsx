import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Aluno } from './Aluno.tsx';
import { Professor } from './Professor.tsx';
import { Slides } from './Slides.tsx';
import './estilo.css';

// /slide = apresentação das regras; #professor = TV do professor; qualquer outro endereço = tela do aluno.
const tela = /\/slide\/?$/.test(location.pathname) ? <Slides /> : location.hash === '#professor' ? <Professor /> : <Aluno />;
createRoot(document.getElementById('root')!).render(<StrictMode>{tela}</StrictMode>);
addEventListener('hashchange', () => location.reload());
