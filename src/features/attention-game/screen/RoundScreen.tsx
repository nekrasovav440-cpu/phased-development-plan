import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Scenario } from "@/features/files/scenarioSchema";
import type { RoundState } from "../round/engine";
import { useRound } from "../round/useRound";
import { ActionPanel } from "./ActionPanel";
import { ChatPanel } from "./ChatPanel";
import { formatClock } from "./formatClock";
import { ParticipantCard } from "./ParticipantCard";

/** Экран занятия: карточки участников, таймер, чат и панель действий. */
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

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-4 shadow-xs">
        <div className="min-w-0">
          <p className="text-xs tracking-wide text-muted-foreground uppercase">Тема занятия</p>
          <h1 className="truncate text-xl font-semibold">{scenario.topic}</h1>
          <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
            {mode}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Осталось</p>
            <p role="timer" className="text-3xl font-semibold tabular-nums">
              {formatClock(scenario.durationSec - state.timeSec)}
            </p>
          </div>
          <Button variant="outline" onClick={round.stop} disabled={done}>
            Завершить
          </Button>
        </div>
      </header>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section
          aria-label="Участники"
          className="grid content-start items-start gap-3 sm:grid-cols-2"
        >
          {scenario.participants.map((participant, index) => (
            <ParticipantCard
              key={participant.id}
              participant={participant}
              index={index}
              level={state.levels[index] ?? 0}
              thinking={state.pending?.participantId === participant.id}
              open={openId === participant.id}
              canAsk={!done && state.pending === null}
              questions={scenario.actions.individual}
              onToggle={() => setOpenId(openId === participant.id ? null : participant.id)}
              onAsk={(question) => round.ask(participant.id, question)}
            />
          ))}
        </section>
        <div className="grid content-start gap-4">
          <ActionPanel
            scenario={scenario}
            state={state}
            disabled={done}
            onUseAnswer={round.reuseAnswer}
            onGroup={round.group}
          />
          <ChatPanel messages={state.chat} />
        </div>
      </div>
    </main>
  );
}
