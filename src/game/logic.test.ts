import { describe, expect, it } from 'vitest';
import {
  buildPot,
  buildTurnOrder,
  drawPairs,
  isCycleEnd,
  isValidPin,
  popPot,
  rankPairs,
  returnWordToPot,
  seededRng,
  shuffle,
  validateWord,
} from './logic';
import type { Pair } from './types';

const ids = ['a', 'b', 'c', 'd', 'e', 'f'];

describe('shuffle', () => {
  it('conserva los elementos y no muta la entrada', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input, seededRng(7));
    expect(out.slice().sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });

  it('es determinista con la misma semilla', () => {
    expect(shuffle(ids, seededRng(42))).toEqual(shuffle(ids, seededRng(42)));
  });
});

describe('drawPairs', () => {
  it('forma parejas con todos los jugadores una sola vez', () => {
    const pairs = drawPairs(ids, seededRng(3));
    expect(pairs).toHaveLength(3);
    const flat = pairs.flatMap((p) => p.playerIds).sort();
    expect(flat).toEqual(ids.slice().sort());
    expect(pairs.map((p) => p.id)).toEqual([1, 2, 3]);
  });

  it('rechaza número impar y menos de 4 jugadores', () => {
    expect(() => drawPairs(['a', 'b', 'c'], seededRng(1))).toThrow();
    expect(() => drawPairs(['a', 'b'], seededRng(1))).toThrow();
  });
});

describe('buildTurnOrder', () => {
  const pairs: Pair[] = [
    { id: 1, playerIds: ['a', 'b'] },
    { id: 2, playerIds: ['c', 'd'] },
    { id: 3, playerIds: ['e', 'f'] },
  ];

  it('alterna parejas: primeros miembros, luego segundos', () => {
    expect(buildTurnOrder(pairs)).toEqual(['a', 'c', 'e', 'b', 'd', 'f']);
  });

  it('detecta el cierre de ciclo', () => {
    expect(isCycleEnd(4, 6)).toBe(false);
    expect(isCycleEnd(5, 6)).toBe(true);
    expect(isCycleEnd(11, 6)).toBe(true);
  });
});

describe('bote', () => {
  it('se construye barajado con todas las palabras', () => {
    const words = ['sol', 'luna', 'mar', 'rio'];
    const pot = buildPot(words, seededRng(9));
    expect(pot.slice().sort()).toEqual(words.slice().sort());
  });

  it('popPot saca la primera palabra', () => {
    expect(popPot(['sol', 'luna', 'mar'])).toEqual(['luna', 'mar']);
  });

  it('returnWordToPot devuelve la palabra y rebaraja sin perder nada', () => {
    const pot = returnWordToPot(['sol', 'luna'], 'mar', seededRng(5));
    expect(pot).toHaveLength(3);
    expect(pot).toContain('mar');
    expect(pot).not.toEqual(['sol', 'luna', 'mar']);
  });
});

describe('rankPairs', () => {
  const pairs: Pair[] = [
    { id: 1, playerIds: ['a', 'b'] },
    { id: 2, playerIds: ['c', 'd'] },
  ];

  it('suma los puntos de la pareja y ordena de mayor a menor', () => {
    const ranked = rankPairs(pairs, { a: 2, b: 1, c: 5, d: 0 });
    expect(ranked[0].pairId).toBe(2);
    expect(ranked[0].points).toBe(5);
    expect(ranked[1].points).toBe(3);
    expect(ranked[1].players).toEqual([
      { playerId: 'a', points: 2 },
      { playerId: 'b', points: 1 },
    ]);
  });

  it('los jugadores sin puntos cuentan cero', () => {
    const ranked = rankPairs(pairs, {});
    expect(ranked.every((p) => p.points === 0)).toBe(true);
  });
});

describe('validateWord', () => {
  it('acepta palabras normales con tildes y ñ', () => {
    expect(validateWord('camión', [])).toEqual({ ok: true, word: 'camión' });
    expect(validateWord('  piñata ', [])).toEqual({ ok: true, word: 'piñata' });
  });

  it('rechaza vacías, dos palabras, números y longitud fuera de rango', () => {
    expect(validateWord('', []).ok).toBe(false);
    expect(validateWord('dos palabras', []).ok).toBe(false);
    expect(validateWord('abc1', []).ok).toBe(false);
    expect(validateWord('ab', []).ok).toBe(false);
    expect(validateWord('x'.repeat(21), []).ok).toBe(false);
  });

  it('rechaza artículos, preposiciones y palabras vacías', () => {
    for (const w of ['el', 'la', 'de', 'con', 'pero', 'que', 'nosotros', 'mi']) {
      const res = validateWord(w, []);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error).toContain('común');
    }
  });

  it('rechaza nombres propios escritos con mayúscula', () => {
    const res = validateWord('Mesa', []);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toContain('nombres propios');
  });

  it('rechaza nombres de pila, países y ciudades', () => {
    expect(validateWord('lucia', []).ok).toBe(false);
    expect(validateWord('francia', []).ok).toBe(false);
    expect(validateWord('madrid', []).ok).toBe(false);
  });

  it('rechaza repetidas ignorando tildes y mayúsculas del texto guardado', () => {
    const res = validateWord('camion', ['camión']);
    expect(res).toEqual({ ok: false, error: 'Esa palabra ya está en juego.' });
  });
});

describe('PIN', () => {
  it('exige exactamente 4 dígitos', () => {
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
  });
});
