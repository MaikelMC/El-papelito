import { useState } from 'react';
import { Clock, Hand, Notes, Sparkle } from '../components/icons';
import { Button, Screen } from '../components/ui';
import { TURN_SECONDS } from '../game/logic';
import { useGame } from '../store/gameStore';

const RULES = [
  { icon: Hand, title: 'Un móvil para todos', text: 'Se pasa de mano en mano.' },
  { icon: Clock, title: `${TURN_SECONDS} segundos por turno`, text: 'Mímica, gestos y nada de sonidos.' },
  { icon: Sparkle, title: '5 palabras por jugador', text: 'Se barajan todas en un bote común.' },
];

export function HomeScreen() {
  const { hasSavedGame, resume, startNewGame, resetAll } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const saved = hasSavedGame();

  return (
    <Screen>
      <header className="flex items-center gap-2 pb-6 pt-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
          <Notes size={20} />
        </span>
        <span className="font-display text-lg font-extrabold tracking-tight">El Papelito</span>
        <span className="chip ml-auto">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          Sin conexión
        </span>
      </header>

      <section className="mt-auto flex flex-col">
        <p className="label">Juego de mímica</p>
        <h1 className="mt-2 max-w-[16ch] text-4xl font-extrabold leading-[1.05]">
          Las palabras se escriben{' '}
          <span className="text-accent">a escondidas</span>.
        </h1>
        <p className="mt-3 max-w-[34ch] text-base leading-relaxed text-muted">
          Cuatro o más jugadores, por parejas, con un solo móvil. Adivina por gestos antes de
          que se acabe el tiempo.
        </p>
      </section>

      <ul className="stagger mb-auto space-y-2.5 pt-7">
        {RULES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="card flex items-center gap-3 px-3.5 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
              <Icon size={20} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[0.95rem] font-bold leading-tight">{title}</p>
              <p className="truncate text-xs text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="dock flex flex-col gap-2">
        {saved && (
          <Button size="lg" variant="ghost" className="w-full" onClick={resume}>
            Continuar partida
          </Button>
        )}
        <Button size="xl" className="w-full" onClick={startNewGame}>
          Nueva partida
        </Button>

        <div className="pt-1 text-center">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-muted/80 transition hover:text-muted"
            >
              Reiniciar todo
            </button>
          ) : (
            <div className="card animate-pop space-y-3 p-4 text-left">
              <p className="text-sm font-semibold">¿Borrar jugadores, palabras y puntos?</p>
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
                  variant="danger"
                  className="flex-1"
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
