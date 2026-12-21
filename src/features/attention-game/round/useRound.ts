import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  GroupAction,
  IndividualAction,
  Scenario,
  UseAnswerAction,
} from "@/features/files/scenarioSchema";
import { simulateRound, type InstructorAction } from "./engine";

/** Слой интерфейса: реальные часы и журнал кликов. Все расчёты делает движок. */
export function useRound(scenario: Scenario) {
  const startedAt = useRef(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [actions, setActions] = useState<InstructorAction[]>([]);
  const [stopped, setStopped] = useState(false);

  const readClock = useCallback(
    () =>
      Math.min(scenario.durationSec, Math.floor((performance.now() - startedAt.current) / 1000)),
    [scenario.durationSec],
  );

  const state = useMemo(
    () => simulateRound(scenario, actions, elapsedSec),
    [scenario, actions, elapsedSec],
  );
  const done = stopped || state.finished;

  useEffect(() => {
    startedAt.current = performance.now();
  }, []);

  useEffect(() => {
    if (done) return;
    const timer = setInterval(() => setElapsedSec(readClock()), 200);
    return () => clearInterval(timer);
  }, [done, readClock]);

  const record = (make: (atSec: number) => InstructorAction) => {
    if (done) return;
    const atSec = readClock();
    setElapsedSec(atSec);
    setActions((previous) => [...previous, make(atSec)]);
  };

  return {
    state,
    done,
    ask: (participantId: string, question: IndividualAction) =>
      record((atSec) => ({ atSec, type: "ask", participantId, question })),
    reuseAnswer: (kind: UseAnswerAction) => record((atSec) => ({ atSec, type: "useAnswer", kind })),
    group: (kind: GroupAction) => record((atSec) => ({ atSec, type: "group", kind })),
    stop: () => setStopped(true),
  };
}
