import type { Rules } from "@/features/files/scenarioSchema";

// Правила изменения шкал внимания. Чистые функции: получают шкалы и числа из сценария.

export function clampLevel(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export function shiftAll(levels: readonly number[], delta: number): number[] {
  return levels.map((level) => clampLevel(level + delta));
}

/** Один шаг монолога (1 секунда без паузы). Возвращает новые шкалы и счётчик секунд. */
export function monologueSecond(
  levels: readonly number[],
  secondsSinceDrop: number,
  rules: Rules,
): { levels: number[]; secondsSinceDrop: number } {
  const next = secondsSinceDrop + 1;
  if (next < rules.monologueDropEverySec) return { levels: [...levels], secondsSinceDrop: next };
  return { levels: shiftAll(levels, -rules.monologueDropAmount), secondsSinceDrop: 0 };
}

/** Повторное обращение к тому же участнику в пределах окна. */
export function isRepeatAddress(
  rules: Rules,
  previousAskSec: number | undefined,
  nowSec: number,
): boolean {
  return previousAskSec !== undefined && nowSec - previousAskSec <= rules.repeatWindowSec;
}

/** Ответ участника: ответившему полный бонус (или сниженный при повторе), остальным — малый. */
export function applyAnswer(
  levels: readonly number[],
  answererIndex: number,
  rules: Rules,
  repeat: boolean,
): number[] {
  const own = repeat ? rules.repeatAnswerBonus : rules.answerBonus;
  return levels.map((level, index) =>
    clampLevel(level + (index === answererIndex ? own : rules.answerBonusOthers)),
  );
}
