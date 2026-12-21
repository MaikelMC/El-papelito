import { pairColor, playerById } from '../store/gameStore';
import type { Pair, Player } from '../game/types';

/** Esquema simple de la mesa: cada pareja se sienta una persona frente a la otra. */
export function TableScheme({ pairs, players }: { pairs: Pair[]; players: Player[] }) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white/70 p-3 dark:border-white/10 dark:bg-white/5">
      <p className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-black/40 dark:text-white/40">
        Mesa
      </p>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {pairs.map((pair) => {
          const a = playerById(players, pair.playerIds[0]);
          const b = playerById(players, pair.playerIds[1]);
          const color = pairColor(pair.id);
          return (
            <div key={pair.id} className="min-w-[128px] flex-1 text-center">
              <div
                className="truncate rounded-xl px-2 py-1.5 text-sm font-bold text-white"
                style={{ backgroundColor: color }}
              >
                {a?.name}
              </div>
              <div className="my-1 flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wide text-black/35 dark:text-white/35">
                <span>⇅</span>
                <span className="h-px w-4 bg-current" />
                <span>⇅</span>
              </div>
              <div
                className="truncate rounded-xl px-2 py-1.5 text-sm font-bold text-white opacity-90"
                style={{ backgroundColor: color }}
              >
                {b?.name}
              </div>
              <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-black/40 dark:text-white/40">
                Pareja {pair.id}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
