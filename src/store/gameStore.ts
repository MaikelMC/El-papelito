import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  MIN_PLAYERS,
  WORDS_PER_PLAYER,
  buildPot,
  buildTurnOrder,
  drawPairs,
  isCycleEnd,
  popPot,
  returnWordToPot,
} from '../game/logic';
import type { Pair, Player } from '../game/types';

export type Screen =
  | 'home'
  | 'players'
  | 'roulette'
  | 'order'
  | 'words'
  | 'unlock'
  | 'game'
  | 'mime'
  | 'vote'
  | 'final';

export type Round = 1 | 2 | 3;

export type GamePhase = 'handoff' | 'playing' | 'timeup' | 'pass' | 'scoreboard';

type GameData = {
  screen: Screen;
  savedScreen: Screen | null;
  round: Round;
  /** Palabras de cada ronda, para la votación de la ronda 3. */
  wordsByRound: Record<number, string[]>;
  players: Player[];
  pairs: Pair[];
  turnOrder: string[];
  wordsByPlayer: Record<string, string[]>;
  unlocked: string[];
  pot: string[];
  scores: Record<string, number>;
  turnIndex: number;
  phase: GamePhase;
  currentWord: string | null;
  resumed: boolean;
};

type Actions = {
  goTo: (screen: Screen) => void;
  addPlayer: (name: string) => string | null;
  renamePlayer: (id: string, name: string) => string | null;
  removePlayer: (id: string) => void;
  startNewGame: () => void;
  resetAll: () => void;
  spinPairs: () => void;
  setPairs: (pairs: Pair[]) => void;
  setWords: (playerId: string, words: string[]) => void;
  markUnlocked: (playerId: string) => void;
  startRound2: () => void;
  startRound3: (words: string[]) => void;
  startGame: () => void;
  startTurn: () => void;
  correct: () => void;
  timeUp: () => void;
  goPass: () => void;
  skipWord: () => void;
  forfeitTurn: () => void;
  continueAfterPass: () => void;
  afterScoreboard: () => void;
  clearResume: () => void;
  revanche: () => void;
  hasSavedGame: () => boolean;
  resume: () => void;
};

export type GameStore = GameData & Actions;

const initialState: GameData = {
  screen: 'home',
  savedScreen: null,
  round: 1,
  wordsByRound: {},
  players: [],
  pairs: [],
  turnOrder: [],
  wordsByPlayer: {},
  unlocked: [],
  pot: [],
  scores: {},
  turnIndex: 0,
  phase: 'handoff',
  currentWord: null,
  resumed: false,
};

export const PAIR_COLORS = [
  '#b93f36',
  '#a86b1e',
  '#0f766e',
  '#37507a',
  '#7b3f5b',
  '#4f6b2f',
  '#8a5a44',
  '#3f5d76',
];

export function pairColor(pairId: number): string {
  return PAIR_COLORS[(pairId - 1) % PAIR_COLORS.length];
}

const normalizeName = (name: string) => name.trim().replace(/\s+/g, ' ');

function validateName(players: Player[], name: string, ignoreId?: string): string | null {
  const clean = normalizeName(name);
  if (clean.length < 2) return 'El nombre necesita al menos 2 letras.';
  if (clean.length > 18) return 'Máximo 18 caracteres.';
  const taken = players.some(
    (p) => p.id !== ignoreId && p.name.toLowerCase() === clean.toLowerCase(),
  );
  if (taken) return 'Ese nombre ya está en la lista.';
  return null;
}

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      goTo: (screen) =>
        set((s) => ({
          screen,
          savedScreen: screen === 'home' ? s.savedScreen : screen,
        })),

      addPlayer: (name) => {
        const { players } = get();
        const error = validateName(players, name);
        if (error) return error;
        const player: Player = {
          id: `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          name: normalizeName(name),
        };
        set({ players: [...players, player] });
        return null;
      },

      renamePlayer: (id, name) => {
        const { players } = get();
        const error = validateName(players, name, id);
        if (error) return error;
        set({
          players: players.map((p) =>
            p.id === id ? { ...p, name: normalizeName(name) } : p,
          ),
        });
        return null;
      },

      removePlayer: (id) =>
        set((s) => ({ players: s.players.filter((p) => p.id !== id) })),

      startNewGame: () =>
        set((s) => ({
          ...initialState,
          screen: 'players',
          savedScreen: 'players',
          players: s.players,
        })),

      resetAll: () => set({ ...initialState }),

      spinPairs: () => {
        const { players } = get();
        if (players.length < MIN_PLAYERS || players.length % 2 !== 0) return;
        const pairs = drawPairs(players.map((p) => p.id));
        set({ pairs, turnOrder: buildTurnOrder(pairs), screen: 'roulette' });
      },

      // Parejas creadas a mano: se numeran en el orden en que se formaron.
      setPairs: (pairs) => {
        const clean = pairs.map((pair, i) => ({
          id: i + 1,
          playerIds: [pair.playerIds[0], pair.playerIds[1]] as [string, string],
        }));
        set({ pairs: clean, turnOrder: buildTurnOrder(clean) });
      },

      setWords: (playerId, words) => {
        if (words.length !== WORDS_PER_PLAYER) throw new Error('Faltan palabras.');
        set((s) => ({ wordsByPlayer: { ...s.wordsByPlayer, [playerId]: words } }));
      },

      markUnlocked: (playerId) =>
        set((s) => ({
          unlocked: s.unlocked.includes(playerId)
            ? s.unlocked
            : [...s.unlocked, playerId],
        })),

      // Segunda ronda: mímica. Mismos jugadores y parejas, palabras nuevas.
      startRound2: () => {
        const s = get();
        set({
          ...initialState,
          screen: 'words',
          savedScreen: 'words',
          players: s.players,
          pairs: s.pairs,
          turnOrder: s.turnOrder,
          scores: s.scores,
          round: 2,
        });
      },

      // Tercera ronda: con las palabras que gane la votación, una sola palabra por pista.
      startRound3: (words) => {
        const s = get();
        set({
          ...initialState,
          screen: 'game',
          savedScreen: 'game',
          players: s.players,
          pairs: s.pairs,
          turnOrder: s.turnOrder,
          scores: s.scores,
          wordsByRound: s.wordsByRound,
          round: 3,
          pot: buildPot(words),
          phase: 'handoff',
        });
      },

      startGame: () => {
        const { wordsByPlayer, players, scores: previous, round, wordsByRound } = get();
        const allWords = players.flatMap((p) => wordsByPlayer[p.id] ?? []);
        set({
          screen: 'game',
          savedScreen: 'game',
          wordsByRound: { ...wordsByRound, [round]: allWords },
          pot: buildPot(allWords),
          // En la ronda 2 se suman los puntos de la ronda 1.
          scores: Object.fromEntries(players.map((p) => [p.id, previous[p.id] ?? 0])),
          turnIndex: 0,
          phase: 'handoff',
          currentWord: null,
          resumed: false,
        });
      },

      startTurn: () =>
        set((s) => ({
          phase: 'playing',
          currentWord: s.pot[0] ?? null,
          resumed: false,
        })),

      correct: () =>
        set((s) => {
          const currentId = s.turnOrder[s.turnIndex];
          if (!currentId || s.phase !== 'playing') return s;
          const pot = popPot(s.pot);
          return {
            pot,
            scores: {
              ...s.scores,
              [currentId]: (s.scores[currentId] ?? 0) + 1,
            },
            currentWord: pot[0] ?? null,
            phase: pot.length === 0 ? 'pass' : s.phase,
          };
        }),

      timeUp: () =>
        set((s) => {
          if (s.phase !== 'playing') return s;
          const pot = s.currentWord
            ? returnWordToPot(s.pot, s.currentWord)
            : s.pot;
          return { pot, currentWord: null, phase: 'timeup' };
        }),

      goPass: () => set({ phase: 'pass', currentWord: null }),

      // Palabra descartada a propósito: sale del bote y no da puntos.
      skipWord: () =>
        set((s) => {
          if (s.phase !== 'playing') return s;
          const pot = popPot(s.pot);
          return {
            pot,
            currentWord: pot[0] ?? null,
            phase: pot.length === 0 ? 'pass' : s.phase,
          };
        }),

      // Fallo o trampa: se acaba el turno aunque quede tiempo y la palabra vuelve al bote.
      forfeitTurn: () =>
        set((s) => {
          if (s.phase !== 'playing') return s;
          const pot = s.currentWord ? returnWordToPot(s.pot, s.currentWord) : s.pot;
          return { pot, currentWord: null, phase: 'pass' };
        }),

      continueAfterPass: () =>
        set((s) => {
          const wasCycleEnd = isCycleEnd(s.turnIndex, s.turnOrder.length);
          const nextIndex = (s.turnIndex + 1) % s.turnOrder.length;
          if (s.pot.length === 0) {
            return { turnIndex: nextIndex, phase: 'scoreboard' };
          }
          return {
            turnIndex: nextIndex,
            phase: wasCycleEnd ? 'scoreboard' : 'handoff',
          };
        }),

      afterScoreboard: () =>
        set((s) => {
          if (s.pot.length > 0) return { phase: 'handoff', currentWord: null };
          if (s.round === 1) return { screen: 'mime' };
          if (s.round === 2) return { screen: 'vote' };
          return { screen: 'final' };
        }),

      clearResume: () => set({ resumed: false }),

      revanche: () =>
        set((s) => ({
          ...initialState,
          screen: 'words',
          savedScreen: 'words',
          players: s.players,
          pairs: s.pairs,
          turnOrder: s.turnOrder,
          round: 1,
        })),

      hasSavedGame: () => {
        const s = get();
        return (
          s.players.length > 0 &&
          (s.screen === 'game' || (s.savedScreen !== null && s.savedScreen !== 'home'))
        );
      },

      resume: () => {
        const s = get();
        set({ screen: s.savedScreen ?? 'players' });
      },
    }),
    {
      name: 'el-papelito-v1',
      partialize: (s): GameData => ({
        screen: s.screen,
        savedScreen: s.savedScreen,
        round: s.round,
        wordsByRound: s.wordsByRound,
        players: s.players,
        pairs: s.pairs,
        turnOrder: s.turnOrder,
        wordsByPlayer: s.wordsByPlayer,
        unlocked: s.unlocked,
        pot: s.pot,
        scores: s.scores,
        turnIndex: s.turnIndex,
        phase: s.phase,
        currentWord: s.currentWord,
        resumed: s.resumed,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // Fuera del juego, siempre se empieza en la portada (con "Continuar partida").
        if (state.screen !== 'game') {
          if (state.screen !== 'home') state.savedScreen = state.screen;
          state.screen = 'home';
        }
        // Nunca reanudar un cronómetro a medias: vuelve a la pantalla de pase.
        if (state.screen === 'game' && (state.phase === 'playing' || state.phase === 'timeup')) {
          state.phase = 'handoff';
          state.currentWord = null;
          state.resumed = true;
        }
        if (state.screen === 'game' && (state.pot.length === 0 || state.turnOrder.length === 0)) {
          state.screen = 'home';
        }
      },
    },
  ),
);

export function playerById(players: Player[], id: string | undefined): Player | undefined {
  return players.find((p) => p.id === id);
}

export function pairOfPlayer(pairs: Pair[], playerId: string | undefined): Pair | undefined {
  return pairs.find((pair) => pair.playerIds.includes(playerId ?? ''));
}

export function partnerOf(pair: Pair | undefined, playerId: string): string | undefined {
  return pair?.playerIds.find((id) => id !== playerId);
}
