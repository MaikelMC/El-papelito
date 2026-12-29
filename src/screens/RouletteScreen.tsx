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
  const timer = useRef<number | null>(null);

  const applyPairs = () => {
    useGame.setState({ pairs: [], turnOrder: [] });
    spinPairs();
    setSpinning(false);
  };

  const spin = () => {
    setSpinning(true);
    setRotation((r) => r + 900 + Math.floor(Math.random() * 360));
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      applyPairs();
    }, SPIN_MS);
  };

  // Saltar: muestra las parejas al momento, sin esperar al giro.
  const skip = () => {
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    applyPairs();
  };

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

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
        meta={<span className="chip">{players.length}</span>}
      />

      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-2">
        <Wheel
          labels={players.map((p) => p.name)}
          rotation={rotation}
          durationMs={SPIN_MS}
        />

        {!revealed ? (
          <p className="animate-breathe font-display text-lg font-bold text-accent">
            Mezclando nombres…
          </p>
        ) : (
          <ul className="stagger w-full space-y-2">
            {pairs.map((pair) => {
              const a = playerById(players, pair.playerIds[0]);
              const b = playerById(players, pair.playerIds[1]);
              const color = pairColor(pair.id);
              return (
                <li
                  key={pair.id}
                  className="flex items-center gap-3 rounded-2xl px-3.5 py-3 text-white"
                  style={{ backgroundColor: color }}
                >
                  <span className="rounded-full bg-black/20 px-2.5 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wide">
                    {pair.id}
                  </span>
                  <span className="truncate text-[1.05rem] font-bold">
                    {a?.name} <span className="opacity-70">y</span> {b?.name}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="dock mt-2 flex flex-col gap-2">
        {revealed ? (
          <>
            <Button size="xl" className="w-full" onClick={() => goTo('order')}>
              Continuar
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="w-full"
              onClick={() => {
                useGame.setState({ pairs: [], turnOrder: [] });
                started.current = true;
                spin();
              }}
            >
              Volver a sortear
            </Button>
          </>
        ) : (
          <Button size="lg" variant="ghost" className="w-full" onClick={skip}>
            Saltar
          </Button>
        )}
      </div>
    </Screen>
  );
}
