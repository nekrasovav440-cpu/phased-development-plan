import type { RoundState } from "@/features/attention-game/round/engine";
import { computeScore } from "@/features/attention-game/rules/score";
import { REPORT_FORMAT_VERSION, type Report } from "@/features/files/reportSchema";
import { scenarioChecksum } from "@/features/files/scenarioChecksum";
import type { Scenario } from "@/features/files/scenarioSchema";

/** Собирает отчёт о раунде: снимок правил, журнал, график группы и разбивку балла. */
export function buildReport(scenario: Scenario, state: RoundState, date: Date): Report {
  return {
    formatVersion: REPORT_FORMAT_VERSION,
    kind: "report",
    date: date.toISOString(),
    scenario: {
      id: scenario.id,
      title: scenario.title,
      topic: scenario.topic,
      version: scenario.version,
    },
    playedSec: state.timeSec,
    rules: {
      rules: scenario.rules,
      scoring: scenario.scoring,
      checksum: scenarioChecksum(scenario),
    },
    groupSeries: state.samples.map(
      (levels) =>
        Math.round((levels.reduce((sum, level) => sum + level, 0) / levels.length) * 10) / 10,
    ),
    journal: state.journal,
    score: computeScore(scenario.participants, state.samples, scenario.scoring),
  };
}
