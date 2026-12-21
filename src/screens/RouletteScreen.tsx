import { useEffect, useRef, useState } from 'react';
import { Wheel } from '../components/Wheel';
import { Button, Screen, ScreenHeader } from '../components/ui';
import { useGame, pairColor, playerById } from '../store/gameStore';

const SPIN_MS = 1600;

export function RouletteScreen() {
  const { players, pairs, spinPairs, goTo } = useGame();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const started = useRef(false);

  const spin = () => {
    setSpinning(true);
    setRotation((r) => r + 900 + Math.floor(Math.random() * 360));
    window.setTimeout(() => {
      useGame.setState({ pairs: [], turnOrder: [] });
      spinPairs();
      setSpinning(false);
    }, SPIN_MS);
  };

  useEffect(() => {
    if (started.current || pairs.length > 0) return;
    started.current = true;
    spin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const revealed = pairs.length > 0 && !spinning;

  return (
    <Screen>
      <ScreenHeader
        title="Ruleta de parejas"
        subtitle={revealed ? 'Estas son las parejas de la partida.' : 'Girando…'}
        onBack={revealed ? () => goTo('players') : undefined}
      />

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <Wheel
          labels={players.map((p) => p.name)}
          rotation={rotation}
          durationMs={SPIN_MS}
        />

        {!revealed ? (
          <p className="animate-pulse font-display text-lg font-bold text-violet-600 dark:text-violet-300">
            Mezclando nombres…
          </p>
        ) : (
          <ul className="grid w-full grid-cols-1 gap-2">
            {pairs.map((pair, i) => {
              const a = playerById(players, pair.playerIds[0]);
              const b = playerById(players, pair.playerIds[1]);
              const color = pairColor(pair.id);
              return (
                <li
                  key={pair.id}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-white opacity-0 animate-pop"
                  style={{
                    backgroundColor: color,
                    animationDelay: `${i * 220}ms`,
                  }}
                >
                  <span className="rounded-full bg-black/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide">
                    Pareja {pair.id}
                  </span>
                  <span className="truncate text-lg font-bold">
                    {a?.name} <span className="opacity-70">y</span> {b?.name}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {revealed && (
        <div className="mt-5 flex flex-col gap-2">
          <Button
            size="xl"
            onClick={() => {
              useGame.setState({ pairs: [], turnOrder: [] });
              started.current = true;
              spin();
            }}
          >
            Volver a sortear
          </Button>
          <Button size="lg" variant="ghost" onClick={() => goTo('order')}>
            Continuar
          </Button>
        </div>
      )}
    </Screen>
  );
}
