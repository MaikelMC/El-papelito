import { PAIR_COLORS } from '../store/gameStore';
import { Dice } from './icons';

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/** Ruleta estilo rueda de la fortuna. Solo SVG + transición CSS. */
export function Wheel({
  labels,
  rotation,
  durationMs,
}: {
  labels: string[];
  rotation: number;
  durationMs: number;
}) {
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;
  const n = Math.max(labels.length, 1);
  const step = 360 / n;

  return (
    <div className="relative mx-auto h-[min(78vw,300px)] w-[min(78vw,300px)]">
      <div className="absolute inset-0 rounded-full bg-accent/10 blur-md" aria-hidden />
      <div
        className="relative h-full w-full will-change-transform"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: `transform ${durationMs}ms cubic-bezier(0.16, 0.84, 0.3, 1)`,
        }}
      >
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full">
          {labels.map((label, i) => {
            const start = -90 + i * step;
            const end = start + step;
            const p1 = polar(cx, cy, r, start);
            const p2 = polar(cx, cy, r, end);
            const large = step > 180 ? 1 : 0;
            const mid = (i + 0.5) * step;
            return (
              <g key={`${label}-${i}`}>
                <path
                  d={`M ${cx} ${cy} L ${p1.x} ${p1.y} A ${r} ${r} 0 ${large} 1 ${p2.x} ${p2.y} Z`}
                  fill={PAIR_COLORS[i % PAIR_COLORS.length]}
                  stroke="var(--surface)"
                  strokeWidth="2.5"
                />
                <text
                  x={polar(cx, cy, r * 0.6, mid - 90).x}
                  y={polar(cx, cy, r * 0.6, mid - 90).y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="14"
                  fontWeight="700"
                  fill="#ffffff"
                  style={{
                    fontFamily: '"Baloo 2", system-ui, sans-serif',
                    transform: `rotate(${-rotation}deg)`,
                    transformBox: 'fill-box',
                    transformOrigin: 'center',
                    transition: `transform ${durationMs}ms cubic-bezier(0.16, 0.84, 0.3, 1)`,
                  }}
                >
                  {label.length > 9 ? `${label.slice(0, 8)}·` : label}
                </text>
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r={38} fill="rgb(var(--surface))" />
          <circle cx={cx} cy={cy} r={38} fill="none" stroke="rgb(var(--line) / 0.12)" strokeWidth="1.5" />
        </svg>
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-ink">
          <Dice size={30} />
        </div>
      </div>

      {/* Aguja fija arriba */}
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute -top-1 left-1/2 h-7 w-7 -translate-x-1/2 text-ink drop-shadow-sm"
        aria-hidden
      >
        <path d="M12 21l-7-13h14z" fill="currentColor" />
      </svg>
    </div>
  );
}
