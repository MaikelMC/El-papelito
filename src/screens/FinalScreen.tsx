import { Confetti } from '../components/Confetti';
import { Trophy } from '../components/icons';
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
      <section className="flex flex-1 flex-col items-center justify-center py-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent-ink animate-pop">
          <Trophy size={32} />
        </span>
        <p className="label mt-4">Pareja ganadora</p>
        <h1 className="mt-1 max-w-[20ch] font-display text-3xl font-extrabold leading-tight">
          {winnerNames}
        </h1>
        <p className="mt-1 font-display text-xl font-bold text-muted">
          {winners?.points ?? 0} puntos
        </p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-muted/80">
          Suma de las tres rondas
        </p>
      </section>

      <ol className="stagger space-y-2">
        {ranked.map((entry, index) => {
          const color = pairColor(entry.pairId);
          return (
            <li key={entry.pairId} className="card flex items-center gap-3 px-3 py-2.5">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold text-white"
                style={{ backgroundColor: color }}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">Pareja {entry.pairId}</p>
                <p className="truncate text-xs text-muted">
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

      <div className="dock mt-3 flex flex-col gap-2">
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
