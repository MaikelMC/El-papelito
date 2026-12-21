import { useMemo, useState } from 'react';
import { Button, ErrorText, Screen, ScreenHeader, Sheet } from '../components/ui';
import { WORDS_PER_PLAYER, isValidPin, validateWord } from '../game/logic';
import { normalizeWord } from '../game/words';
import { useGame } from '../store/gameStore';

type Step = 'pin' | 'words';

const emptyWords = () => Array.from({ length: WORDS_PER_PLAYER }, () => '');

export function WordsScreen() {
  const { players, wordsByPlayer, pins, setWords: saveWords, checkPin, goTo } = useGame();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [step, setStep] = useState<Step>('pin');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [words, setWords] = useState<string[]>(emptyWords);
  const [wordErrors, setWordErrors] = useState<(string | null)[]>(emptyWords);
  const [busy, setBusy] = useState(false);

  const activePlayer = players.find((p) => p.id === activeId);
  const alreadyHasWords = activeId ? Boolean(wordsByPlayer[activeId]) : false;
  const readyCount = players.filter((p) => (wordsByPlayer[p.id]?.length ?? 0) === WORDS_PER_PLAYER).length;
  const allReady = readyCount === players.length && players.length > 0;

  const usedWords = useMemo(() => {
    return players
      .filter((p) => p.id !== activeId)
      .flatMap((p) => wordsByPlayer[p.id] ?? []);
  }, [players, wordsByPlayer, activeId]);

  const openPlayer = (id: string) => {
    setActiveId(id);
    setStep('pin');
    setPin('');
    setPinConfirm('');
    setPinError(null);
    setWords(wordsByPlayer[id] ?? emptyWords());
    setWordErrors(emptyWords().map(() => null));
  };

  const close = () => {
    setActiveId(null);
    setBusy(false);
  };

  const submitPin = async () => {
    if (!activeId) return;
    setPinError(null);

    if (pins[activeId]) {
      setBusy(true);
      const ok = await checkPin(activeId, pin);
      setBusy(false);
      if (!ok) {
        setPinError('PIN incorrecto. Inténtalo otra vez.');
        return;
      }
      setStep('words');
      return;
    }

    if (!isValidPin(pin)) {
      setPinError('El PIN debe tener 4 dígitos.');
      return;
    }
    if (pin !== pinConfirm) {
      setPinError('Los dos PIN no coinciden.');
      return;
    }
    setStep('words');
  };

  const submitWords = async () => {
    if (!activeId) return;
    const errors: (string | null)[] = emptyWords().map(() => null);
    const accepted: string[] = [];
    let hasError = false;

    words.forEach((raw, index) => {
      if (!raw.trim()) {
        errors[index] = 'Falta esta palabra.';
        hasError = true;
        return;
      }
      const result = validateWord(raw, [...usedWords, ...accepted]);
      if (!result.ok) {
        errors[index] = result.error;
        hasError = true;
        return;
      }
      accepted.push(result.word);
    });

    const unique = new Set(accepted.map(normalizeWord));
    if (unique.size !== accepted.length) {
      hasError = true;
    }

    setWordErrors(errors);
    if (hasError) return;

    setBusy(true);
    await saveWords(activeId, pin, accepted);
    setBusy(false);
    close();
  };

  return (
    <Screen>
      <ScreenHeader
        title="Escribir palabras"
        subtitle="Cada jugador escribe 5 palabras a escondidas."
        onBack={() => goTo('order')}
      />

      <div className="mb-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-rose-500 transition-all duration-500"
            style={{ width: `${players.length ? (readyCount / players.length) * 100 : 0}%` }}
          />
        </div>
        <span className="whitespace-nowrap text-sm font-bold text-black/60 dark:text-white/60">
          {readyCount}/{players.length} listos
        </span>
      </div>

      <ul className="flex-1 space-y-2 overflow-y-auto">
        {players.map((p) => {
          const done = (wordsByPlayer[p.id]?.length ?? 0) === WORDS_PER_PLAYER;
          return (
            <li key={p.id}>
              <button
                onClick={() => openPlayer(p.id)}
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
                  {done ? 'Listo' : 'Escribir →'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-4">
        {allReady ? (
          <div className="animate-pop space-y-2">
            <p className="text-center font-display text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              ¡Partida lista!
            </p>
            <Button size="xl" className="w-full" onClick={() => goTo('unlock')}>
              Ver mis palabras
            </Button>
          </div>
        ) : (
          <p className="text-center text-sm text-black/50 dark:text-white/50">
            Pasa el móvil a cada jugador. Las palabras quedan ocultas al guardar.
          </p>
        )}
      </div>

      <Sheet
        open={Boolean(activePlayer)}
        onClose={close}
        title={activePlayer?.name ?? ''}
      >
        {step === 'pin' && (
          <div className="space-y-3">
            <p className="text-sm text-black/60 dark:text-white/60">
              {alreadyHasWords
                ? 'Introduce tu PIN para ver y cambiar tus palabras.'
                : 'Crea un PIN de 4 dígitos. Lo usarás para ver tus palabras sin que nadie más las vea.'}
            </p>
            <input
              className="field text-center text-2xl tracking-[0.5em]"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              autoFocus
              placeholder="••••"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinError(null);
              }}
            />
            {!alreadyHasWords && (
              <input
                className="field text-center text-2xl tracking-[0.5em]"
                inputMode="numeric"
                maxLength={4}
                placeholder="repite el PIN"
                value={pinConfirm}
                onChange={(e) => {
                  setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setPinError(null);
                }}
              />
            )}
            {pinError && <ErrorText>{pinError}</ErrorText>}
            <Button size="lg" className="w-full" disabled={busy} onClick={submitPin}>
              {alreadyHasWords ? 'Entrar' : 'Crear PIN'}
            </Button>
          </div>
        )}

        {step === 'words' && (
          <div className="space-y-3">
            <p className="text-sm text-black/60 dark:text-white/60">
              Una sola palabra por línea. Sin nombres propios. Escribe en minúsculas.
            </p>
            {words.map((word, index) => (
              <div key={index}>
                <input
                  className="field"
                  placeholder={`Palabra ${index + 1}`}
                  value={word}
                  maxLength={20}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => {
                    const next = words.slice();
                    next[index] = e.target.value;
                    setWords(next);
                    if (wordErrors[index]) {
                      const errs = wordErrors.slice();
                      errs[index] = null;
                      setWordErrors(errs);
                    }
                  }}
                />
                {wordErrors[index] && <ErrorText>{wordErrors[index]}</ErrorText>}
              </div>
            ))}
            <Button
              size="lg"
              className="w-full"
              disabled={busy || words.some((w) => !w.trim())}
              onClick={submitWords}
            >
              Guardar y ocultar
            </Button>
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
