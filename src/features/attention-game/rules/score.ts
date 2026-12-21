import type { ScoreBreakdown } from "@/features/files/reportSchema";
import type { Scoring } from "@/features/files/scenarioSchema";

function mean(values: readonly number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/**
 * Единственный расчёт итогового балла. samples[секунда][участник] — шкалы, снятые раз в секунду.
 * Итог = вес группы × среднее по участникам их средних + вес «самого низкого» × его среднее.
 */
export function computeScore(
  participants: readonly { id: string; name: string }[],
  samples: readonly (readonly number[])[],
  scoring: Scoring,
): ScoreBreakdown {
  const participantAverages = participants.map((participant, index) => ({
    participantId: participant.id,
    name: participant.name,
    average: round(mean(samples.map((levels) => levels[index] ?? 0)), 2),
  }));
  const groupAverage = round(mean(participantAverages.map((p) => p.average)), 2);
  const lowest = participantAverages.reduce(
    (min, current) => (current.average < min.average ? current : min),
    participantAverages[0] ?? { participantId: "", name: "", average: 0 },
  );
  const groupContribution = round((groupAverage * scoring.groupWeight) / 100, 2);
  const lowestContribution = round((lowest.average * scoring.lowestWeight) / 100, 2);
  const total = Math.min(100, Math.max(0, round(groupContribution + lowestContribution, 1)));
  return {
    total,
    groupAverage,
    lowest,
    weights: { groupWeight: scoring.groupWeight, lowestWeight: scoring.lowestWeight },
    groupContribution,
    lowestContribution,
    participantAverages,
  };
}
