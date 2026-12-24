import { pairColor, playerById } from '../store/gameStore';
import type { Pair, Player } from '../game/types';
import { Swap } from './icons';

/** Esquema simple de la mesa: cada pareja se sienta una persona frente a la otra. */
export function TableScheme({ pairs, players }: { pairs: Pair[]; players: Player[] }) {
  return (
    <div className="card p-3.5">
      <div className="mb-3 flex items-center gap-2">
        <span className="label">Mesa</span>
        <span className="h-px flex-1 bg-line" />
        <Swap size={16} className="text-muted" />
      </div>
      <div className="-mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1">
        {pairs.map((pair) => {
          const a = playerById(players, pair.playerIds[0]);
          const b = playerById(players, pair.playerIds[1]);
          const color = pairColor(pair.id);
          return (
            <div key={pair.id} className="min-w-[124px] flex-1 snap-start">
              <div
                className="truncate rounded-xl px-2.5 py-1.5 text-center text-sm font-bold text-white"
                style={{ backgroundColor: color }}
              >
                {a?.name}
              </div>
              <div className="my-1.5 flex items-center justify-center gap-1 text-muted">
                <span className="h-1 w-1 rounded-full bg-current opacity-50" />
                <span className="h-px w-6 bg-current opacity-25" />
                <span className="h-1 w-1 rounded-full bg-current opacity-50" />
              </div>
              <div
                className="truncate rounded-xl px-2.5 py-1.5 text-center text-sm font-bold text-white/95"
                style={{ backgroundColor: color, opacity: 0.86 }}
              >
                {b?.name}
              </div>
              <p className="mt-1.5 text-center text-[10px] font-bold uppercase tracking-widest text-muted">
                Pareja {pair.id}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
