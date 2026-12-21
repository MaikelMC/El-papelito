const COLORS = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#14b8a6'];

/** Confeti ligero: solo CSS, sin librerías. */
export function Confetti({ pieces = 24 }: { pieces?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {Array.from({ length: pieces }).map((_, i) => {
        const left = (i * 100) / pieces + (i % 3) * 1.5;
        return (
          <span
            key={i}
            className="absolute top-0 block h-3 w-2 rounded-sm animate-fall"
            style={{
              left: `${left}%`,
              backgroundColor: COLORS[i % COLORS.length],
              animationDelay: `${(i % 8) * 0.18}s`,
              animationDuration: `${2.2 + (i % 5) * 0.25}s`,
            }}
          />
        );
      })}
    </div>
  );
}
