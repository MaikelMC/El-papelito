import { useState } from 'react';
import { Check, Close, Pencil, Plus, Trash } from '../components/icons';
import { Button, ErrorText, IconButton, Screen, ScreenHeader } from '../components/ui';
import { MIN_PLAYERS } from '../game/logic';
import { pairColor, useGame } from '../store/gameStore';

export function PlayersScreen() {
  const { players, addPlayer, removePlayer, renamePlayer, goTo, setPairs } = useGame();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [mode, setMode] = useState<'random' | 'manual'>('random');
  // Parejas hechas a mano, en orden de creación.
  const [manual, setManual] = useState<[string, string][]>([]);
  const [picked, setPicked] = useState<string | null>(null);

  const odd = players.length % 2 === 1;
  const enough = players.length >= MIN_PLAYERS;
  const validManual = manual.filter(
    ([a, b]) => players.some((p) => p.id === a) && players.some((p) => p.id === b),
  );
  const pairedIds = new Map<string, number>();
  validManual.forEach(([a, b], i) => {
    pairedIds.set(a, i + 1);
    pairedIds.set(b, i + 1);
  });
  const manualReady = enough && players.every((p) => pairedIds.has(p.id));
  const canContinue = mode === 'manual' ? manualReady : enough && !odd;

  const togglePair = (id: string) => {
    if (pairedIds.has(id)) {
      setManual(validManual.filter(([a, b]) => a !== id && b !== id));
      setPicked(null);
      return;
    }
    if (picked === null) {
      setPicked(id);
      return;
    }
    if (picked === id) {
      setPicked(null);
      return;
    }
    setManual([...validManual, [picked, id]]);
    setPicked(null);
  };

  const submit = () => {
    const err = addPlayer(name);
    if (err) {
      setError(err);
      return;
    }
    setName('');
    setError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const err = renamePlayer(editingId, editName);
    if (err) {
      setError(err);
      return;
    }
    setEditingId(null);
    setError(null);
  };

  return (
    <Screen>
      <ScreenHeader
        title="Jugadores"
        subtitle={`Mínimo ${MIN_PLAYERS} y siempre un número par.`}
        onBack={() => goTo('home')}
        meta={<span className="chip">{players.length}</span>}
      />

      <div className="flex items-center gap-2">
        <input
          className="field"
          placeholder="Nombre del jugador"
          aria-label="Nombre del jugador"
          value={name}
          maxLength={18}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <Button size="md" className="shrink-0 px-4" onClick={submit}>
          <Plus size={20} />
          Añadir
        </Button>
      </div>
      {error && <ErrorText>{error}</ErrorText>}

      <div className="mt-3 grid grid-cols-2 gap-2">
        {(['random', 'manual'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`h-10 rounded-xl border text-sm font-bold transition active:scale-[0.97] ${
              mode === m
                ? 'border-accent bg-accent text-white'
                : 'border-line/15 bg-surface text-muted'
            }`}
          >
            {m === 'random' ? 'Al azar' : 'A mano'}
          </button>
        ))}
      </div>

      {mode === 'manual' && (
        <div className="mt-3">
          <p className="text-sm text-muted">
            Toca dos nombres para hacer una pareja. Toca a alguien con pareja para separarla.
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {players.map((p) => {
              const pairId = pairedIds.get(p.id);
              return (
                <li key={p.id}>
                  <button
                    onClick={() => togglePair(p.id)}
                    className={`w-full truncate rounded-xl border px-3 py-2.5 text-sm font-bold transition active:scale-[0.97] ${
                      pairId
                        ? 'border-transparent text-white'
                        : picked === p.id
                          ? 'border-accent bg-accent-soft text-accent-ink'
                          : 'border-line/15 bg-surface text-ink'
                    }`}
                    style={pairId ? { backgroundColor: pairColor(pairId) } : undefined}
                  >
                    {p.name}
                    {pairId ? ` · ${pairId}` : picked === p.id ? ' · elige pareja' : ''}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <ul className="stagger mt-4 flex-1 space-y-2">
        {players.map((p, i) => (
          <li key={p.id} className="card flex items-center gap-3 py-2.5 pl-3 pr-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent-ink">
              {i + 1}
            </span>
            {editingId === p.id ? (
              <>
                <input
                  className="field h-11 flex-1 px-3"
                  value={editName}
                  maxLength={18}
                  autoFocus
                  aria-label={`Nuevo nombre para ${p.name}`}
                  onChange={(e) => {
                    setEditName(e.target.value);
                    setError(null);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                />
                <IconButton
                  label="Guardar"
                  onClick={saveEdit}
                  className="border-transparent bg-emerald-600 text-white"
                >
                  <Check size={20} />
                </IconButton>
                <IconButton
                  label="Cancelar"
                  onClick={() => {
                    setEditingId(null);
                    setError(null);
                  }}
                >
                  <Close size={20} />
                </IconButton>
              </>
            ) : (
              <>
                <span className="min-w-0 flex-1 truncate text-[1.05rem] font-semibold">
                  {p.name}
                </span>
                <IconButton
                  label={`Editar ${p.name}`}
                  onClick={() => {
                    setEditingId(p.id);
                    setEditName(p.name);
                    setError(null);
                  }}
                >
                  <Pencil size={19} />
                </IconButton>
                <IconButton
                  label={`Eliminar ${p.name}`}
                  onClick={() => removePlayer(p.id)}
                  className="text-[#b3261e]"
                >
                  <Trash size={19} />
                </IconButton>
              </>
            )}
          </li>
        ))}

        {players.length === 0 && (
          <li className="mt-6 flex flex-col items-center gap-2 rounded-card border border-dashed border-line/20 px-6 py-10 text-center">
            <span className="text-muted">Aún no hay jugadores.</span>
            <span className="text-sm text-muted">Escribe un nombre arriba y pulsa Añadir.</span>
          </li>
        )}
      </ul>

      <div className="dock space-y-2">
        {mode === 'random' && odd && (
          <p className="rounded-xl bg-amber-500/15 px-3 py-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
            Hay un número impar de jugadores: falta o sobra uno.
          </p>
        )}
        {mode === 'random' && !odd && !enough && (
          <p className="text-center text-sm text-muted">
            {players.length === 0
              ? `Necesitas al menos ${MIN_PLAYERS} jugadores.`
              : `Faltan ${MIN_PLAYERS - players.length} para empezar.`}
          </p>
        )}
        {mode === 'manual' && !manualReady && (
          <p className="text-center text-sm text-muted">
            {players.length < MIN_PLAYERS
              ? `Necesitas al menos ${MIN_PLAYERS} jugadores.`
              : 'Faltan jugadores sin pareja.'}
          </p>
        )}
        {canContinue && (
          <p className="text-center text-sm text-muted">
            {players.length} jugadores · {players.length / 2} parejas
          </p>
        )}
        <Button
          size="xl"
          className="w-full"
          disabled={!canContinue}
          onClick={() => {
            if (mode === 'manual') {
              setPairs(
                validManual.map(([a, b]) => ({ id: 0, playerIds: [a, b] as [string, string] })),
              );
            }
            goTo('roulette');
          }}
        >
          {mode === 'manual' ? 'Usar estas parejas' : 'Sortear parejas'}
        </Button>
      </div>
    </Screen>
  );
}
