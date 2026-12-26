import { Hand } from '../components/icons';
import { Button, Screen } from '../components/ui';
import { useGame } from '../store/gameStore';

/** Cartel de aviso antes de la ronda de mímica. */
export function MimeScreen() {
  const startRound2 = useGame((s) => s.startRound2);

  const rules = [
    'Solo gestos. No se puede hablar, ni susurrar, ni decir la palabra.',
    'No se puede hacer ningún sonido: ni con la boca, ni con objetos.',
    'Si se habla o se hace ruido, la pareja pierde el punto.',
    'No hay "pasar palabra": todas las palabras se juegan.',
  ];

  return (
    <Screen>
      <section className="flex flex-1 flex-col items-center justify-center py-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent-ink animate-pop">
          <Hand size={32} />
        </span>
        <p className="label mt-4">Segunda ronda</p>
        <h1 className="mt-1 max-w-[18ch] font-display text-3xl font-extrabold leading-tight">
          Ahora, solo con mímica
        </h1>
        <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-muted">
          Las mismas parejas y los mismos turnos. Cada jugador escribe 5 palabras nuevas.
        </p>
      </section>

      <section className="card space-y-3 p-4">
        <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-accent-ink dark:text-accent">
          <Hand size={18} /> Reglas de esta ronda
        </p>
        <ul className="space-y-2.5">
          {rules.map((rule) => (
            <li key={rule} className="flex gap-2.5 text-sm leading-snug">
              <span className="mt-[7px] block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
        <p className="rounded-2xl bg-accent-soft px-3 py-2.5 text-sm font-semibold leading-snug text-accent-ink">
          Las palabras deben poder explicarse con gestos: si no hay forma de hacerlo sin hablar, no
          vale.
        </p>
      </section>

      <div className="dock mt-4">
        <Button size="xl" className="w-full" onClick={startRound2}>
          Entendido, escribir palabras
        </Button>
      </div>
    </Screen>
  );
}
