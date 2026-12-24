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
        meta={<span className="chip">{turnOrder.length}</span>}
      />

      <TableScheme pairs={pairs} players={players} />

      <p className="label mb-2 mt-5">Turnos</p>
      <ol className="stagger flex-1 space-y-2">
        {turnOrder.map((playerId, index) => {
          const player = playerById(players, playerId);
          const pair = pairOfPlayer(pairs, playerId);
          const partner = pair?.playerIds.find((id) => id !== playerId);
          const color = pair ? pairColor(pair.id) : '#c1443a';
          return (
            <li key={`${playerId}-${index}`} className="card flex items-center gap-3 px-3 py-2.5">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: color }}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold leading-tight">{player?.name}</p>
                <p className="truncate text-xs text-muted">
                  Adivina {playerById(players, partner)?.name} · Pareja {pair?.id}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="dock mt-3">
        <Button size="xl" className="w-full" onClick={() => goTo('words')}>
          Escribir palabras
        </Button>
      </div>
    </Screen>
  );
}
