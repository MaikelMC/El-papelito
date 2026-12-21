const SECTOR_COLORS = ['#7c3aed', '#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899'];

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
  const r = size / 2 - 6;
  const n = Math.max(labels.length, 1);
  const step = 360 / n;

  return (
    <div className="relative mx-auto h-[300px] w-[300px]">
      <div
        className="h-full w-full will-change-transform"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: `transform ${durationMs}ms cubic-bezier(0.16, 0.84, 0.3, 1)`,
        }}
      >
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full drop-shadow-xl">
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
                  fill={SECTOR_COLORS[i % SECTOR_COLORS.length]}
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="2"
                />
                <g transform={`rotate(${mid} ${cx} ${cy})`}>
                  <text
                    x={cx}
                    y={cy - r * 0.62}
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight="700"
                    fill="#ffffff"
                    style={{ fontFamily: '"Baloo 2", system-ui, sans-serif' }}
                  >
                    {label.length > 9 ? `${label.slice(0, 8)}…` : label}
                  </text>
                </g>
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r={34} fill="#0b1020" stroke="#ffffff" strokeWidth="4" />
          <text
            x={cx}
            y={cy + 6}
            textAnchor="middle"
            fontSize="22"
            fill="#ffffff"
          >
            🎲
          </text>
        </svg>
      </div>
      {/* Aguja fija arriba */}
      <div className="pointer-events-none absolute left-1/2 top-[-10px] -translate-x-1/2 text-3xl drop-shadow">
        🔻
      </div>
    </div>
  );
}
