import { useState } from 'react';
import { Button, ErrorText, Screen, ScreenHeader } from '../components/ui';
import { MIN_PLAYERS } from '../game/logic';
import { useGame } from '../store/gameStore';

export function PlayersScreen() {
  const { players, addPlayer, removePlayer, renamePlayer, goTo } = useGame();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const odd = players.length % 2 === 1;
  const enough = players.length >= MIN_PLAYERS;
  const canContinue = enough && !odd;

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
      />

      <div className="flex gap-2">
        <input
          className="field"
          placeholder="Nombre del jugador"
          value={name}
          maxLength={18}
          autoComplete="off"
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <Button size="md" className="shrink-0 px-5" onClick={submit}>
          Añadir
        </Button>
      </div>
      {error && <ErrorText>{error}</ErrorText>}

      <ul className="mt-4 flex-1 space-y-2">
        {players.map((p, i) => (
          <li
            key={p.id}
            className="card flex items-center gap-3 py-3 animate-slideIn"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/15 text-sm font-bold text-violet-600 dark:text-violet-300">
              {i + 1}
            </span>
            {editingId === p.id ? (
              <input
                className="field h-10 flex-1 py-0 text-base"
                value={editName}
                maxLength={18}
                autoFocus
                onChange={(e) => {
                  setEditName(e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
              />
            ) : (
              <span className="flex-1 truncate text-lg font-semibold">{p.name}</span>
            )}

            {editingId === p.id ? (
              <>
                <button
                  className="rounded-lg px-2 py-1 text-sm font-semibold text-violet-600"
                  onClick={saveEdit}
                >
                  Guardar
                </button>
                <button
                  className="rounded-lg px-2 py-1 text-sm text-black/40 dark:text-white/40"
                  onClick={() => {
                    setEditingId(null);
                    setError(null);
                  }}
                >
                  Cancelar
                </button>
              </>
            ) : (
              <>
                <button
                  aria-label={`Editar ${p.name}`}
                  className="rounded-lg px-2 py-1 text-black/40 dark:text-white/40"
                  onClick={() => {
                    setEditingId(p.id);
                    setEditName(p.name);
                    setError(null);
                  }}
                >
                  ✏️
                </button>
                <button
                  aria-label={`Eliminar ${p.name}`}
                  className="rounded-lg px-2 py-1 text-rose-500"
                  onClick={() => removePlayer(p.id)}
                >
                  ✕
                </button>
              </>
            )}
          </li>
        ))}

        {players.length === 0 && (
          <li className="mt-8 text-center text-black/40 dark:text-white/40">
            Aún no hay jugadores. Añade el primero.
          </li>
        )}
      </ul>

      <div className="sticky bottom-0 mt-4 space-y-2 bg-gradient-to-t from-[#fdf6ec] via-[#fdf6ec] to-transparent pt-2 dark:from-[#0b1020] dark:via-[#0b1020]">
        {odd && (
          <p className="rounded-xl bg-amber-400/20 px-3 py-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
            Hay un número impar de jugadores: falta o sobra uno.
          </p>
        )}
        {!odd && !enough && (
          <p className="text-center text-sm text-black/50 dark:text-white/50">
            Faltan {MIN_PLAYERS - players.length} jugador(es) para empezar.
          </p>
        )}
        <Button
          size="xl"
          className="w-full"
          disabled={!canContinue}
          onClick={() => goTo('roulette')}
        >
          Sortear parejas
        </Button>
      </div>
    </Screen>
  );
}
