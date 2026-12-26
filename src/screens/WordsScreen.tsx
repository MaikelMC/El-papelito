import { useMemo, useState } from 'react';
import { ChevronRight } from '../components/icons';
import { Avatar, Button, ErrorText, Progress, Screen, ScreenHeader, Sheet } from '../components/ui';
import { WORDS_PER_PLAYER, isValidPin, validateWord } from '../game/logic';
import { normalizeWord } from '../game/words';
import { reviewWords } from '../lib/validateWords';
import { useGame } from '../store/gameStore';

type Step = 'pin' | 'words';

const emptyWords = () => Array.from({ length: WORDS_PER_PLAYER }, () => '');

export function WordsScreen() {
  const { players, wordsByPlayer, pins, setWords: saveWords, checkPin, goTo, round } = useGame();
  const isMime = round === 2;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [step, setStep] = useState<Step>('pin');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [words, setWords] = useState<string[]>(emptyWords);
  const [wordErrors, setWordErrors] = useState<(string | null)[]>(emptyWords);
  const [busy, setBusy] = useState(false);
  const [skipReview, setSkipReview] = useState(false);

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
    setSkipReview(false);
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

    // Revisión con IA: palabras de verdad, no demasiado fáciles ni disparates.
    if (!skipReview) {
      setBusy(true);
      const reviews = await reviewWords(accepted, isMime ? 'mime' : 'word');
      setBusy(false);

      if (!reviews) {
        // Sin conexión o revisión caída: se avisa y se puede guardar igual.
        setSkipReview(true);
        return;
      }

      const aiErrors: (string | null)[] = words.map(() => null);
      let blocked = false;
      reviews.forEach((review, index) => {
        if (!review.ok) {
          aiErrors[index] = review.reason ?? 'Esa palabra no vale. Elige otra.';
          blocked = true;
        }
      });
      if (blocked) {
        setWordErrors(aiErrors);
        return;
      }
    }

    setBusy(true);
    await saveWords(activeId, pin, accepted);
    setBusy(false);
    close();
  };

  return (
    <Screen>
      <ScreenHeader
        title={isMime ? 'Palabras de mímica' : 'Escribir palabras'}
        subtitle={
          isMime
            ? 'Ronda 2: 5 palabras nuevas que se puedan explicar solo con gestos.'
            : 'Cada jugador escribe 5 palabras a escondidas.'
        }
        onBack={() => goTo('order')}
      />

      <div className="mb-3 flex items-center gap-3">
        <Progress value={players.length ? (readyCount / players.length) * 100 : 0} tone={allReady ? 'ok' : 'accent'} />
        <span className="whitespace-nowrap text-sm font-bold text-muted">
          {readyCount}/{players.length}
        </span>
      </div>

      <ul className="stagger flex-1 space-y-2 overflow-y-auto pb-2">
        {players.map((p) => {
          const done = (wordsByPlayer[p.id]?.length ?? 0) === WORDS_PER_PLAYER;
          return (
            <li key={p.id}>
              <button
                onClick={() => openPlayer(p.id)}
                aria-label={p.name}
                className="card press flex w-full items-center gap-3 py-2.5 pl-3 pr-2 text-left"
              >
                <Avatar name={p.name} done={done} />
                <span className="min-w-0 flex-1 truncate text-[1.05rem] font-semibold">{p.name}</span>
                <span className="shrink-0 text-sm font-semibold text-muted">
                  {done ? 'Listo' : 'Escribir'}
                </span>
                <ChevronRight size={18} className="shrink-0 text-muted/60" />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="dock mt-2">
        {allReady ? (
          <div className="animate-pop space-y-3">
            <p className="text-center text-sm font-bold text-emerald-700 dark:text-emerald-400">
              Palabras guardadas. Ahora cada uno ve las suyas.
            </p>
            <Button size="xl" className="w-full" onClick={() => goTo('unlock')}>
              Ver mis palabras
            </Button>
          </div>
        ) : (
          <p className="pb-2 text-center text-sm text-muted">
            Pasa el móvil a cada jugador. Sus palabras quedan ocultas al guardar.
          </p>
        )}
      </div>

      <Sheet open={Boolean(activePlayer)} onClose={close} title={activePlayer?.name ?? ''}>
        {step === 'pin' && (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-muted">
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
              aria-label="PIN"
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
                aria-label="Repite el PIN"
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
            <p className="text-sm leading-relaxed text-muted">
              {isMime
                ? 'Solo se podrá hacer con gestos. Nada de sonidos ni conceptos que no se puedan ver: elige cosas que se puedan actuar.'
                : 'Una sola palabra, sin nombres propios. Da igual mayúsculas o tildes. Revisamos que sean palabras de verdad y no demasiado simples.'}
            </p>
            {words.map((word, index) => (
              <div key={index}>
                <input
                  className="field"
                  placeholder={`Palabra ${index + 1}`}
                  aria-label={`Palabra ${index + 1}`}
                  value={word}
                  maxLength={20}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint={index === words.length - 1 ? 'done' : 'next'}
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
            {skipReview && (
              <p className="text-sm font-semibold leading-relaxed text-amber-800 dark:text-amber-400">
                No se pudieron revisar las palabras. Puede que no haya conexión. Pulsa otra vez para
                guardarlas sin revisar.
              </p>
            )}
            <Button
              size="lg"
              className="w-full"
              disabled={busy || words.some((w) => !w.trim())}
              onClick={submitWords}
            >
              {busy
                ? 'Revisando palabras…'
                : skipReview
                  ? 'Guardar sin revisar'
                  : 'Guardar y ocultar'}
            </Button>
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
