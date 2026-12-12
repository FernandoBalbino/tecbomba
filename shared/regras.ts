// Números do jogo, usados pelo servidor e pelas telas.

export const VIDAS = { min: 1, max: 5, padrao: 3 };
export const TEMPOS = [6, 8, 10, 12, 15, 20, 30]; // segundos para a bomba estourar (por vez)
export const TEMPO_PADRAO = 12;
export const FALHAS_PARA_TROCAR = 3; // 3 explosões seguidas na mesma sílaba: troca
export const MAX_JOGADORES = 40;
export const AVATARES = 40; // todos diferentes (cor × formato)
export const MAX_NOME = 16;
export const MAX_TEXTO = 30;

export const PREPARAR_MS = 2500; // "Preparar..." antes da primeira vez
export const ENTRE_VEZES_MS = 450; // a seta gira até o próximo depois de um acerto
export const DEPOIS_EXPLOSAO_MS = 1700; // explosão + bomba nova
export const TEMPO_OFFLINE_MS = 3000; // aluno desconectado: a vez dele dura só isso

// Sílabas: mínimo de palavras-base com aquelas letras (deixa o jogo fácil de achar resposta).
export const MIN_PALAVRAS_2 = 30;
export const MIN_PALAVRAS_3 = 10;
export const CHANCE_3_LETRAS = 0.6;

export const OCIOSO_MS = 20 * 60_000; // sala parada: desconecta todos para o Render free dormir
export const APAGAR_SALA_MS = 3 * 3600_000;
