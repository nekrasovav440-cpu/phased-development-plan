import { MessageSquare, Mic, MicOff } from "lucide-react";
import type { ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Participant } from "@/features/files/scenarioSchema";
import { cn } from "@/lib/utils";
import { LevelBar } from "./LevelBar";

const TONES = [
  { tile: "bg-chart-1/25", avatar: "bg-chart-1" },
  { tile: "bg-chart-2/25", avatar: "bg-chart-2" },
  { tile: "bg-chart-3/25", avatar: "bg-chart-3" },
  { tile: "bg-chart-4/25", avatar: "bg-chart-4" },
  { tile: "bg-chart-5/25", avatar: "bg-chart-5" },
];

const CHIP = "rounded-md bg-background/75 px-1.5 py-0.5 text-xs font-medium";

/** Плитка участника встречи: «камера выключена», имя, микрофон и шкала внимания. */
export function ParticipantTile({
  participant,
  index,
  level,
  thinking,
  speech,
  open,
  onOpenChange,
  children,
}: {
  participant: Participant;
  index: number;
  level: number;
  thinking: boolean;
  /** Реплика, которую участник произносит сейчас. */
  speech: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Содержимое всплывающего меню плитки. */
  children: ReactNode;
}) {
  const tone = TONES[index % TONES.length];
  const speaking = speech !== null;
  const MicIcon = speaking ? Mic : MicOff;
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "relative aspect-video w-full cursor-pointer overflow-hidden rounded-xl bg-card text-left ring-2 ring-transparent outline-hidden transition-shadow focus-visible:ring-ring",
            open && "ring-ring",
            speaking && "ring-level-high",
          )}
        >
          <span className={cn("absolute inset-0 flex items-center justify-center", tone?.tile)}>
            <span
              aria-hidden
              className={cn(
                "flex aspect-square h-1/2 items-center justify-center rounded-full text-2xl font-semibold sm:text-4xl",
                tone?.avatar,
              )}
            >
              {participant.name.slice(0, 1)}
            </span>
          </span>

          {(speaking || thinking) && (
            <span
              className={cn(
                CHIP,
                "absolute top-2 left-2",
                speaking && "bg-level-high text-background",
              )}
            >
              {speaking ? "Говорит" : "Обдумывает ответ…"}
            </span>
          )}

          {speech && (
            <span className="absolute inset-x-2 bottom-9 rounded-md bg-background/85 px-2 py-1 text-center text-xs">
              <span className="line-clamp-2">{speech}</span>
            </span>
          )}

          <span className="absolute inset-x-2 bottom-2.5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <span className="min-w-0">
              <span className={cn(CHIP, "inline-flex max-w-full items-center gap-1")}>
                <span className="truncate">{participant.name}</span>
                {participant.prefersChat && (
                  <MessageSquare className="size-3.5 shrink-0" aria-label="Чаще пишет в чат" />
                )}
              </span>
            </span>
            <span className={cn(CHIP, "inline-flex shrink-0 items-center gap-1.5")}>
              <span className="tabular-nums">{Math.round(level)}</span>
              <MicIcon
                aria-hidden
                className={cn("size-3.5", speaking ? "text-level-high" : "text-muted-foreground")}
              />
            </span>
          </span>

          <LevelBar level={level} className="absolute inset-x-0 bottom-0 h-1 rounded-none" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} collisionPadding={8} className="dark w-72 p-3">
        {children}
      </PopoverContent>
    </Popover>
  );
}
