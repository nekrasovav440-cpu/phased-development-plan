import { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { Scenario } from "@/features/files/scenarioSchema";
import { cn } from "@/lib/utils";
import type { RoundState } from "../round/engine";
import { useRound } from "../round/useRound";
import { ChatPanel } from "./ChatPanel";
import { ControlBar } from "./ControlBar";
import { formatClock } from "./formatClock";
import { ParticipantMenu } from "./ParticipantMenu";
import { ParticipantTile } from "./ParticipantTile";
import { SelfTile } from "./SelfTile";

/** Сколько секунд после ответа плитка показывает рамку «говорит» и субтитр (только вид). */
const SPEAKING_SEC = 8;

function gridColumns(count: number): string {
  if (count <= 4) return "grid-cols-2";
  if (count <= 9) return "grid-cols-2 md:grid-cols-3";
  return "grid-cols-2 md:grid-cols-3 xl:grid-cols-4";
}

/** Экран занятия в виде окна онлайн-встречи: плитки участников, чат и панель управления. */
export function RoundScreen({
  scenario,
  onFinish,
}: {
  scenario: Scenario;
  onFinish: (state: RoundState) => void;
}) {
  const round = useRound(scenario);
  const { state, done } = round;
  const [openId, setOpenId] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const reported = useRef(false);

  useEffect(() => {
    if (!done || reported.current) return;
    reported.current = true;
    onFinish(state);
  }, [done, state, onFinish]);

  const pendingName = scenario.participants.find(
    (p) => p.id === state.pending?.participantId,
  )?.name;
  let mode = "Монолог: внимание группы снижается";
  if (pendingName) mode = `Пауза: ${pendingName} обдумывает ответ`;
  else if (state.timeSec < state.pausedUntilSec) mode = "Пауза: группа занята заданием";

  const answer = state.lastAnswer;
  const busy = done || state.pending !== null;

  return (
    <main className="dark flex h-dvh flex-col bg-background font-sans text-foreground">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b bg-card px-4 py-2.5">
        <div className="min-w-0">
          <h1 className="truncate font-sans text-base font-semibold sm:text-lg">
            {scenario.topic}
          </h1>
          <p className="truncate text-xs text-muted-foreground" aria-live="polite">
            {mode}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <p className="flex items-center gap-1.5 text-xs font-medium">
            <span aria-hidden className="size-2 animate-pulse rounded-full bg-destructive" />
            Идёт занятие
          </p>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Осталось</p>
            <p role="timer" className="text-xl leading-none font-semibold tabular-nums">
              {formatClock(scenario.durationSec - state.timeSec)}
            </p>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="relative flex min-w-0 flex-1">
          <section aria-label="Участники" className="flex-1 overflow-y-auto p-3 sm:p-4">
            <div
              className={cn(
                "mx-auto grid max-w-6xl gap-2 pb-20 sm:gap-3 sm:pb-28",
                gridColumns(scenario.participants.length),
              )}
            >
              {scenario.participants.map((participant, index) => {
                const own = answer?.participantId === participant.id ? answer : null;
                const thinking = state.pending?.participantId === participant.id;
                return (
                  <ParticipantTile
                    key={participant.id}
                    participant={participant}
                    index={index}
                    level={state.levels[index] ?? 0}
                    thinking={thinking}
                    speech={own && state.timeSec - own.atSec < SPEAKING_SEC ? own.text : null}
                    open={openId === participant.id}
                    onOpenChange={(open) =>
                      setOpenId((current) =>
                        open ? participant.id : current === participant.id ? null : current,
                      )
                    }
                  >
                    <ParticipantMenu
                      participant={participant}
                      thinking={thinking}
                      canAsk={!busy}
                      questions={scenario.actions.individual}
                      answer={own}
                      useAnswerKinds={scenario.actions.useAnswer}
                      canUseAnswer={!busy}
                      onAsk={(question) => round.ask(participant.id, question)}
                      onUseAnswer={(kind) => {
                        round.reuseAnswer(kind);
                        setOpenId(null);
                      }}
                    />
                  </ParticipantTile>
                );
              })}
            </div>
          </section>
          <SelfTile />
        </div>

        <aside className="hidden w-80 shrink-0 flex-col border-l bg-card lg:flex">
          <h2 className="border-b px-4 py-3 font-sans text-sm font-semibold">Чат группы</h2>
          <ChatPanel messages={state.chat} />
        </aside>
      </div>

      <ControlBar
        groupActions={scenario.actions.group}
        cooldownLeftSec={Math.max(0, state.groupCooldownUntilSec - state.timeSec)}
        busy={busy}
        done={done}
        chatCount={state.chat.length}
        onGroup={round.group}
        onOpenChat={() => setChatOpen(true)}
        onStop={round.stop}
      />

      <Sheet open={chatOpen} onOpenChange={setChatOpen}>
        <SheetContent
          aria-describedby={undefined}
          className="dark flex flex-col gap-0 bg-card p-0 text-foreground"
        >
          <SheetTitle className="border-b px-4 py-3 font-sans text-sm font-semibold">
            Чат группы
          </SheetTitle>
          <ChatPanel messages={state.chat} />
        </SheetContent>
      </Sheet>
    </main>
  );
}
