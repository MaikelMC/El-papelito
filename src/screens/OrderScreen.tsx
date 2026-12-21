import { TableScheme } from '../components/TableScheme';
import { Button, Screen, ScreenHeader } from '../components/ui';
import { pairColor, pairOfPlayer, playerById, useGame } from '../store/gameStore';

export function OrderScreen() {
  const { players, pairs, turnOrder, goTo } = useGame();

  return (
    <Screen>
      <ScreenHeader
        title="Orden de turnos"
        subtitle="Se juega por turnos alternando parejas, en bucle."
        onBack={() => goTo('roulette')}
      />

      <TableScheme pairs={pairs} players={players} />

      <ol className="mt-4 flex-1 space-y-2">
        {turnOrder.map((playerId, index) => {
          const player = playerById(players, playerId);
          const pair = pairOfPlayer(pairs, playerId);
          const partner = pair?.playerIds.find((id) => id !== playerId);
          const color = pair ? pairColor(pair.id) : '#7c3aed';
          return (
            <li
              key={`${playerId}-${index}`}
              className="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2.5 dark:bg-white/5"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: color }}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold leading-tight">{player?.name}</p>
                <p className="truncate text-xs text-black/50 dark:text-white/50">
                  Pareja {pair?.id} · adivina {playerById(players, partner)?.name}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-4">
        <Button size="xl" className="w-full" onClick={() => goTo('words')}>
          Escribir palabras
        </Button>
      </div>
    </Screen>
  );
}
