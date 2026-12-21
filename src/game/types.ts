export type Player = {
  id: string;
  name: string;
};

export type Pair = {
  id: number;
  playerIds: [string, string];
};

export type WordEntry = {
  playerId: string;
  word: string;
};

export type PairScore = {
  pairId: number;
  points: number;
  players: { playerId: string; points: number }[];
};

export type ValidationResult =
  | { ok: true; word: string }
  | { ok: false; error: string };
