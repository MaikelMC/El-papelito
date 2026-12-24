import { useState } from 'react';
import { Check, Close, Pencil, Plus, Trash } from '../components/icons';
import { Button, ErrorText, IconButton, Screen, ScreenHeader } from '../components/ui';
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
        {odd && (
          <p className="rounded-xl bg-amber-500/15 px-3 py-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
            Hay un número impar de jugadores: falta o sobra uno.
          </p>
        )}
        {!odd && !enough && (
          <p className="text-center text-sm text-muted">
            {players.length === 0
              ? `Necesitas al menos ${MIN_PLAYERS} jugadores.`
              : `Faltan ${MIN_PLAYERS - players.length} para empezar.`}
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
          onClick={() => goTo('roulette')}
        >
          Sortear parejas
        </Button>
      </div>
    </Screen>
  );
}
