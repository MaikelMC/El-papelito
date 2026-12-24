const COLORS = ['#b93f36', '#a86b1e', '#0f766e', '#37507a', '#7b3f5b', '#4f6b2f'];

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
