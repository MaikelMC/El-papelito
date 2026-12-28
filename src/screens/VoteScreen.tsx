import { useState } from 'react';
import { Button, Screen, ScreenHeader } from '../components/ui';
import { useGame } from '../store/gameStore';

/** Votación para elegir con qué palabras se juega la última ronda. */
export function VoteScreen() {
  const wordsByRound = useGame((s) => s.wordsByRound);
  const startRound3 = useGame((s) => s.startRound3);

  const options = [
    { round: 1, title: 'Palabras de la ronda 1', words: wordsByRound[1] ?? [] },
    { round: 2, title: 'Palabras de la ronda 2', words: wordsByRound[2] ?? [] },
  ];
  const [votes, setVotes] = useState<Record<number, number>>({ 1: 0, 2: 0 });

  const total = votes[1] + votes[2];
  const leader = votes[1] >= votes[2] ? 1 : 2;
  const leadingWords = options.find((o) => o.round === leader)?.words ?? [];

  return (
    <Screen>
      <ScreenHeader
        title="Última ronda"
        subtitle="Votad con qué palabras se juega la ronda 3."
        meta={<span className="chip">{total} votos</span>}
      />

      <div className="stagger flex-1 space-y-3 overflow-y-auto pb-2">
        {options.map((option) => {
          const isLeader = total > 0 && option.round === leader;
          return (
            <div
              key={option.round}
              className={`card p-4 ${isLeader ? 'ring-2 ring-accent' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="label">{option.title}</p>
                <span className="chip border-transparent bg-accent-soft text-accent-ink">
                  {votes[option.round]} {votes[option.round] === 1 ? 'voto' : 'votos'}
                </span>
              </div>
              <p className="mt-2 text-sm leading-snug text-muted">
                {option.words.slice(0, 7).join(' · ')}
                {option.words.length > 7 ? '…' : ''}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-muted/80">
                {option.words.length} palabras
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setVotes((v) => ({ ...v, [option.round]: Math.max(0, v[option.round] - 1) }))}
                  aria-label={`Quitar voto a la ronda ${option.round}`}
                  className="h-11 rounded-xl border border-line bg-surface text-lg font-bold text-muted transition active:scale-[0.97]"
                >
                  −
                </button>
                <Button
                  size="md"
                  className="w-full"
                  onClick={() => setVotes((v) => ({ ...v, [option.round]: v[option.round] + 1 }))}
                >
                  Votar
                </Button>
              </div>
            </div>
          );
        })}

        <section className="card space-y-2 p-4">
          <p className="label">Reglas de la ronda 3</p>
          <ul className="space-y-2">
            {[
              'Solo se puede decir UNA palabra por pista.',
              'No vale decir la palabra del papelito ni una variante de ella.',
              'La pista no puede compartir más del 40% de las letras con la palabra correcta.',
              'Acertar, pasar palabra y perder turno funcionan como siempre.',
            ].map((rule) => (
              <li key={rule} className="flex gap-2.5 text-sm leading-snug">
                <span className="mt-[7px] block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="dock mt-3">
        {total === 0 ? (
          <p className="pb-2 text-center text-sm text-muted">
            Votad al menos una vez para empezar.
          </p>
        ) : (
          <Button
            size="xl"
            className="w-full animate-pop"
            onClick={() => startRound3(leadingWords)}
          >
            Jugar con las de la ronda {leader}
          </Button>
        )}
      </div>
    </Screen>
  );
}
