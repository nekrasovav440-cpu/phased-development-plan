import { cn } from "@/lib/utils";

/** Шкала внимания 0–100 с цветом по уровню. */
export function LevelBar({ level, className }: { level: number; className?: string }) {
  const tone = level >= 60 ? "bg-level-high" : level >= 35 ? "bg-level-mid" : "bg-level-low";
  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(level)}
      aria-label="Шкала внимания"
      className={cn("h-2.5 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", tone)}
        style={{ width: `${level}%` }}
      />
    </div>
  );
}
