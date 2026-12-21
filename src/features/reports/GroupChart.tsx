import { formatClock } from "@/features/attention-game/screen/formatClock";

const WIDTH = 480;
const HEIGHT = 180;

/** Простой график: средняя шкала группы (0–100) по секундам раунда. */
export function GroupChart({ series }: { series: readonly number[] }) {
  const lastIndex = Math.max(1, series.length - 1);
  const points = series
    .map((value, index) => `${(index / lastIndex) * WIDTH},${HEIGHT - (value / 100) * HEIGHT}`)
    .join(" ");
  return (
    <figure className="mt-3">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="График средней шкалы группы по времени"
        className="w-full overflow-visible"
      >
        {[0, 50, 100].map((mark) => (
          <line
            key={mark}
            x1={0}
            x2={WIDTH}
            y1={HEIGHT - (mark / 100) * HEIGHT}
            y2={HEIGHT - (mark / 100) * HEIGHT}
            className="stroke-border"
            strokeWidth={1}
          />
        ))}
        <polyline
          points={points}
          fill="none"
          className="stroke-primary"
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <figcaption className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>0:00</span>
        <span>шкала 0–100</span>
        <span>{formatClock(series.length - 1)}</span>
      </figcaption>
    </figure>
  );
}
