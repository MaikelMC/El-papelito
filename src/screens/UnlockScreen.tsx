import { useEffect, useState } from 'react';
import { Button, ErrorText, Screen, ScreenHeader, Sheet } from '../components/ui';
import { useGame } from '../store/gameStore';

const VIEW_SECONDS = 8;

export function UnlockScreen() {
  const { players, wordsByPlayer, unlocked, checkPin, markUnlocked, startGame, goTo } =
    useGame();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [seconds, setSeconds] = useState(VIEW_SECONDS);
  const [busy, setBusy] = useState(false);

  const activePlayer = players.find((p) => p.id === activeId);
  const allUnlocked = players.length > 0 && players.every((p) => unlocked.includes(p.id));

  useEffect(() => {
    if (!revealed) return;
    if (seconds <= 0) {
      setRevealed(false);
      return;
    }
    const id = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [revealed, seconds]);

  const open = (id: string) => {
    setActiveId(id);
    setPin('');
    setPinError(null);
    setRevealed(false);
    setSeconds(VIEW_SECONDS);
  };

  const close = () => setActiveId(null);

  const submitPin = async () => {
    if (!activeId) return;
    setBusy(true);
    const ok = await checkPin(activeId, pin);
    setBusy(false);
    if (!ok) {
      setPinError('PIN incorrecto.');
      return;
    }
    setRevealed(true);
    setSeconds(VIEW_SECONDS);
  };

  const confirmSeen = () => {
    if (!activeId) return;
    markUnlocked(activeId);
    close();
  };

  return (
    <Screen>
      <ScreenHeader
        title="Tus palabras"
        subtitle="Cada jugador ve solo las suyas antes de empezar."
        onBack={() => goTo('words')}
      />

      <ul className="flex-1 space-y-2 overflow-y-auto">
        {players.map((p) => {
          const done = unlocked.includes(p.id);
          return (
            <li key={p.id}>
              <button
                onClick={() => open(p.id)}
                aria-label={p.name}
                className="card flex w-full items-center gap-3 py-3 text-left transition active:scale-[0.99]"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    done
                      ? 'bg-emerald-500 text-white'
                      : 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                  }`}
                >
                  {done ? '✓' : p.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate text-lg font-semibold">{p.name}</span>
                <span className="shrink-0 text-sm font-semibold text-black/40 dark:text-white/50">
                  {done ? 'Visto' : 'Ver PIN →'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-4">
        {allUnlocked ? (
          <Button size="xl" className="w-full animate-pop" onClick={startGame}>
            ¡Empezar juego!
          </Button>
        ) : (
          <p className="text-center text-sm text-black/50 dark:text-white/50">
            Cuando todos hayan visto sus palabras, podréis empezar.
          </p>
        )}
      </div>

      <Sheet open={Boolean(activePlayer)} onClose={close} title={activePlayer?.name ?? ''}>
        {!revealed ? (
          <div className="space-y-3">
            <p className="text-sm text-black/60 dark:text-white/60">
              Introduce tu PIN para ver tus 5 palabras. Nadie más debe mirar la pantalla.
            </p>
            <input
              className="field text-center text-2xl tracking-[0.5em]"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              placeholder="••••"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinError(null);
              }}
              onKeyDown={(e) => e.key === 'Enter' && submitPin()}
            />
            {pinError && <ErrorText>{pinError}</ErrorText>}
            <Button size="lg" className="w-full" disabled={busy || pin.length !== 4} onClick={submitPin}>
              Ver mis palabras
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-black/60 dark:text-white/60">Memorízalas</p>
              <span className="rounded-full bg-rose-500/15 px-3 py-1 text-sm font-bold text-rose-600 dark:text-rose-300">
                {seconds} s
              </span>
            </div>
            <ul className="grid grid-cols-1 gap-2">
              {(wordsByPlayer[activeId ?? ''] ?? []).map((word) => (
                <li
                  key={word}
                  className="rounded-2xl bg-violet-500/10 px-4 py-3 text-center font-display text-2xl font-bold text-violet-700 dark:text-violet-200"
                >
                  {word}
                </li>
              ))}
            </ul>
            <Button size="lg" className="w-full" onClick={confirmSeen}>
              Ya las vi
            </Button>
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
