import { Button } from "@/components/ui/button";
import type { IndividualAction, Participant } from "@/features/files/scenarioSchema";
import { cn } from "@/lib/utils";
import { INDIVIDUAL_LABELS } from "../scenario/labels";
import { LevelBar } from "./LevelBar";

const AVATAR_TONES = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

export function ParticipantCard({
  participant,
  index,
  level,
  thinking,
  open,
  canAsk,
  questions,
  onToggle,
  onAsk,
}: {
  participant: Participant;
  index: number;
  level: number;
  thinking: boolean;
  open: boolean;
  canAsk: boolean;
  questions: readonly IndividualAction[];
  onToggle: () => void;
  onAsk: (question: IndividualAction) => void;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-4 shadow-xs transition-colors",
        open && "border-primary ring-1 ring-primary",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left"
      >
        <span
          aria-hidden
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full text-lg font-semibold text-primary-foreground",
            AVATAR_TONES[index % AVATAR_TONES.length],
          )}
        >
          {participant.name.slice(0, 1)}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{participant.name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {thinking ? "Обдумывает ответ…" : participant.prefersChat ? "Чаще пишет в чат" : " "}
          </span>
        </span>
        <span className="shrink-0 text-xl font-semibold tabular-nums">{Math.round(level)}</span>
      </button>
      <LevelBar level={level} className="mt-3" />
      {open && (
        <div className="mt-3 grid gap-2">
          {questions.map((question) => (
            <Button
              key={question}
              size="sm"
              variant="secondary"
              className="h-auto justify-start py-2 text-left whitespace-normal"
              disabled={!canAsk}
              onClick={() => onAsk(question)}
            >
              {INDIVIDUAL_LABELS[question]}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
