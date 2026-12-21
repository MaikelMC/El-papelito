import { useState } from 'react';
import { Button, Screen } from '../components/ui';
import { useGame } from '../store/gameStore';

export function HomeScreen() {
  const { players, hasSavedGame, resume, startNewGame, resetAll } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const saved = hasSavedGame();

  return (
    <Screen className="justify-between">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="mb-3 text-6xl">📝</div>
        <h1 className="text-5xl font-extrabold leading-none tracking-tight">
          El{' '}
          <span className="bg-gradient-to-r from-violet-600 to-rose-500 bg-clip-text text-transparent">
            Papelito
          </span>
        </h1>
        <p className="mt-4 max-w-xs text-balance text-lg text-black/60 dark:text-white/60">
          Mímica por parejas. Un solo móvil que se pasa de mano en mano.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Button size="xl" onClick={startNewGame}>
          Nueva partida
        </Button>

        {saved && players.length > 0 && (
          <Button size="lg" variant="ghost" onClick={resume}>
            Continuar partida
          </Button>
        )}

        <div className="mt-4 text-center">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="text-xs font-semibold uppercase tracking-widest text-black/30 underline-offset-4 hover:underline dark:text-white/30"
            >
              Reiniciar todo
            </button>
          ) : (
            <div className="card animate-pop space-y-3">
              <p className="text-sm font-semibold">
                ¿Borrar jugadores, palabras y puntos?
              </p>
              <div className="flex gap-2">
                <Button
                  size="md"
                  variant="ghost"
                  className="flex-1"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancelar
                </Button>
                <Button
                  size="md"
                  className="flex-1 !from-rose-600 !to-rose-500"
                  onClick={() => {
                    resetAll();
                    setConfirmReset(false);
                  }}
                >
                  Sí, borrar
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Screen>
  );
}
