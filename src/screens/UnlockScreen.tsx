import { useEffect, useState } from 'react';
import { ChevronRight, Clock } from '../components/icons';
import { Avatar, Button, ErrorText, Progress, Screen, ScreenHeader, Sheet } from '../components/ui';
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
  const seenCount = players.filter((p) => unlocked.includes(p.id)).length;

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

      <div className="mb-3 flex items-center gap-3">
        <Progress value={players.length ? (seenCount / players.length) * 100 : 0} tone={allUnlocked ? 'ok' : 'accent'} />
        <span className="whitespace-nowrap text-sm font-bold text-muted">
          {seenCount}/{players.length}
        </span>
      </div>

      <ul className="stagger flex-1 space-y-2 overflow-y-auto pb-2">
        {players.map((p) => {
          const done = unlocked.includes(p.id);
          return (
            <li key={p.id}>
              <button
                onClick={() => open(p.id)}
                aria-label={p.name}
                className="card press flex w-full items-center gap-3 py-2.5 pl-3 pr-2 text-left"
              >
                <Avatar name={p.name} done={done} />
                <span className="min-w-0 flex-1 truncate text-[1.05rem] font-semibold">{p.name}</span>
                <span className="shrink-0 text-sm font-semibold text-muted">
                  {done ? 'Visto' : 'Ver PIN'}
                </span>
                <ChevronRight size={18} className="shrink-0 text-muted/60" />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="dock mt-2">
        {allUnlocked ? (
          <Button size="xl" className="w-full animate-pop" onClick={startGame}>
            Empezar el juego
          </Button>
        ) : (
          <p className="pb-2 text-center text-sm text-muted">
            Cuando todos hayan visto sus palabras, podréis empezar.
          </p>
        )}
      </div>

      <Sheet open={Boolean(activePlayer)} onClose={close} title={activePlayer?.name ?? ''}>
        {!revealed ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-muted">
              Introduce tu PIN para ver tus 5 palabras. Nadie más debe mirar la pantalla.
            </p>
            <input
              className="field text-center text-2xl tracking-[0.5em]"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              placeholder="••••"
              aria-label="PIN"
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
              <p className="text-sm text-muted">Memorízalas rápido</p>
              <span className="chip gap-1 border-transparent bg-accent-soft text-accent-ink">
                <Clock size={14} />
                {seconds} s
              </span>
            </div>
            <Progress value={(seconds / VIEW_SECONDS) * 100} />
            <ul className="stagger grid grid-cols-1 gap-2">
              {(wordsByPlayer[activeId ?? ''] ?? []).map((word) => (
                <li
                  key={word}
                  className="rounded-2xl bg-accent-soft px-4 py-3 text-center font-display text-2xl font-bold lowercase text-accent-ink"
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
