import { simulateRound, type InstructorAction } from "@/features/attention-game/round/engine";
import { computeScore } from "@/features/attention-game/rules/score";
import type { ScoreBreakdown } from "@/features/files/reportSchema";
import type { Scenario } from "@/features/files/scenarioSchema";

export interface SettingsCheck {
  subject: string;
  steps: { label: string; levels: number[] }[];
  score: ScoreBreakdown;
}

const MONOLOGUE_SEC = 30;

/**
 * «Проверить настройки»: без реального времени прогоняет через общий движок
 * 30 с монолога → вопрос первому участнику → повторное обращение к нему в течение 30 с.
 */
export function checkSettings(scenario: Scenario): SettingsCheck | null {
  const subject = scenario.participants[0];
  const question = scenario.actions.individual[0];
  if (!subject || !question) return null;

  const firstAnswerSec = MONOLOGUE_SEC + subject.answerDelaySec;
  const secondAskSec = firstAnswerSec + 2;
  const secondAnswerSec = secondAskSec + subject.answerDelaySec;
  const ask = (atSec: number): InstructorAction => ({
    atSec,
    type: "ask",
    participantId: subject.id,
    question,
  });
  const run = { ...scenario, durationSec: Math.max(scenario.durationSec, secondAnswerSec) };
  const final = simulateRound(run, [ask(MONOLOGUE_SEC), ask(secondAskSec)], secondAnswerSec);

  return {
    subject: subject.name,
    steps: [
      { label: "Старт", levels: final.samples[0] ?? [] },
      { label: `${MONOLOGUE_SEC} с монолога`, levels: final.samples[MONOLOGUE_SEC] ?? [] },
      {
        label: `Вопрос: ${subject.name} ответил(а) на ${firstAnswerSec}-й секунде`,
        levels: final.samples[firstAnswerSec] ?? [],
      },
      {
        label: `Повторное обращение через ${secondAskSec - MONOLOGUE_SEC} с: ответ на ${secondAnswerSec}-й секунде`,
        levels: final.levels,
      },
    ],
    score: computeScore(scenario.participants, final.samples, scenario.scoring),
  };
}
