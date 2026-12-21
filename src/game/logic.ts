import type { Pair, PairScore, ValidationResult } from './types';
import { COMMON_WORDS, PROPER_NOUNS, normalizeWord } from './words';

/** Generador aleatorio inyectable para poder testear. */
export type Rng = () => number;

/** Random en [0, 1), factoría simple para tests deterministas. */
export function seededRng(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/** Copia barajada (Fisher-Yates). No muta la entrada. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const MIN_PLAYERS = 4;
export const WORDS_PER_PLAYER = 5;
export const TURN_SECONDS = 60;
export const PIN_LENGTH = 4;

/** Forma parejas al azar a partir de los ids de jugadores. */
export function drawPairs(playerIds: readonly string[], rng: Rng = Math.random): Pair[] {
  if (playerIds.length < MIN_PLAYERS || playerIds.length % 2 !== 0) {
    throw new Error('Se necesita un número par de jugadores (mínimo 4).');
  }
  const mixed = shuffle(playerIds, rng);
  const pairs: Pair[] = [];
  for (let i = 0; i < mixed.length; i += 2) {
    pairs.push({ id: pairs.length + 1, playerIds: [mixed[i], mixed[i + 1]] });
  }
  return pairs;
}

/**
 * Orden de turnos alternando parejas:
 * primer miembro de cada pareja, luego el segundo, y se repite el ciclo.
 */
export function buildTurnOrder(pairs: readonly Pair[]): string[] {
  const firsts = pairs.map((p) => p.playerIds[0]);
  const seconds = pairs.map((p) => p.playerIds[1]);
  return [...firsts, ...seconds];
}

/** ¿El índice del turno cierra un ciclo completo? */
export function isCycleEnd(turnIndex: number, playerCount: number): boolean {
  return playerCount > 0 && (turnIndex + 1) % playerCount === 0;
}

/** Bote común: todas las palabras barajadas. */
export function buildPot(words: readonly string[], rng: Rng = Math.random): string[] {
  return shuffle(words, rng);
}

/** Acierto: quita la palabra de arriba del bote. */
export function popPot(pot: readonly string[]): string[] {
  return pot.slice(1);
}

/** Palabra no adivinada: vuelve al bote y se rebaraja. */
export function returnWordToPot(
  pot: readonly string[],
  word: string,
  rng: Rng = Math.random,
): string[] {
  return shuffle([...pot, word], rng);
}

/** Suma los aciertos de cada jugador y devuelve las parejas ordenadas. */
export function rankPairs(
  pairs: readonly Pair[],
  scores: Readonly<Record<string, number>>,
): PairScore[] {
  return pairs
    .map((pair) => {
      const players = pair.playerIds.map((playerId) => ({
        playerId,
        points: scores[playerId] ?? 0,
      }));
      return {
        pairId: pair.id,
        points: players.reduce((sum, p) => sum + p.points, 0),
        players,
      };
    })
    .sort((a, b) => b.points - a.points || a.pairId - b.pairId);
}

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

const LETTERS = /^[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ]+$/;

/**
 * Valida una palabra nueva.
 * @param usedWords palabras ya guardadas en la partida (en crudo).
 */
export function validateWord(raw: string, usedWords: readonly string[]): ValidationResult {
  const word = raw.trim().replace(/\s+/g, ' ');

  if (word.length === 0) {
    return { ok: false, error: 'Escribe una palabra.' };
  }
  if (word.includes(' ')) {
    return { ok: false, error: 'Solo una palabra, sin espacios.' };
  }
  if (!LETTERS.test(word)) {
    return { ok: false, error: 'Solo letras. Sin números ni símbolos.' };
  }
  if (word !== word.toLowerCase()) {
    return { ok: false, error: 'Nada de nombres propios, juega limpio.' };
  }

  const normalized = normalizeWord(word);
  if (!/^[a-z]+$/.test(normalized)) {
    return { ok: false, error: 'Solo letras. Sin números ni símbolos.' };
  }

  if (PROPER_NOUNS.has(normalized)) {
    return { ok: false, error: 'Nada de nombres propios, juega limpio.' };
  }
  if (COMMON_WORDS.has(normalized)) {
    return { ok: false, error: 'Esa palabra es demasiado común. Elige otra.' };
  }
  if (word.length < 3) {
    return { ok: false, error: 'Mínimo 3 letras.' };
  }
  if (word.length > 20) {
    return { ok: false, error: 'Máximo 20 letras.' };
  }
  if (usedWords.some((w) => normalizeWord(w) === normalized)) {
    return { ok: false, error: 'Esa palabra ya está en juego.' };
  }

  return { ok: true, word };
}

/** Hash SHA-256 del PIN con sal, en hexadecimal. */
export async function hashPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyPin(pin: string, salt: string, hash: string): Promise<boolean> {
  const candidate = await hashPin(pin, salt);
  return candidate === hash;
}
