import { Confetti } from '../components/Confetti';
import { Button, Screen } from '../components/ui';
import { rankPairs } from '../game/logic';
import { pairColor, playerById, useGame } from '../store/gameStore';

export function FinalScreen() {
  const { players, pairs, scores, revanche, startNewGame } = useGame();
  const ranked = rankPairs(pairs, scores);
  const winners = ranked[0];
  const winnerNames = (winners?.players ?? [])
    .map((p) => playerById(players, p.playerId)?.name)
    .filter(Boolean)
    .join(' y ');

  return (
    <Screen>
      <Confetti />
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="text-6xl">🏆</div>
        <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-black/50 dark:text-white/50">
          Pareja ganadora
        </p>
        <h1
          className="mt-1 font-display text-4xl font-extrabold"
          style={{ color: winners ? pairColor(winners.pairId) : undefined }}
        >
          {winnerNames}
        </h1>
        <p className="mt-2 font-display text-2xl font-bold">
          {winners?.points ?? 0} puntos
        </p>
      </div>

      <ol className="space-y-2">
        {ranked.map((entry, index) => {
          const color = pairColor(entry.pairId);
          return (
            <li key={entry.pairId} className="card flex items-center gap-3 py-3">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold text-white"
                style={{ backgroundColor: color }}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">Pareja {entry.pairId}</p>
                <p className="truncate text-xs text-black/50 dark:text-white/50">
                  {entry.players
                    .map((p) => `${playerById(players, p.playerId)?.name}: ${p.points}`)
                    .join(' · ')}
                </p>
              </div>
              <span className="font-display text-2xl font-extrabold tabular-nums">
                {entry.points}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-col gap-2">
        <Button size="xl" className="w-full" onClick={revanche}>
          Revancha con las mismas parejas
        </Button>
        <Button size="lg" variant="ghost" className="w-full" onClick={startNewGame}>
          Nueva partida
        </Button>
      </div>
    </Screen>
  );
}
