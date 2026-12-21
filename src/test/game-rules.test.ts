import { describe, expect, it } from "vitest";
import { simulateRound, type InstructorAction } from "@/features/attention-game/round/engine";
import { computeScore } from "@/features/attention-game/rules/score";
import { builtinScenario } from "@/features/attention-game/scenario/builtin";
import type { Scenario } from "@/features/files/scenarioSchema";

// Сценарий без событий: проверяем только правила шкал. Дилноза отвечает за 3 с, Азиз — за 8 с.
const plain: Scenario = { ...builtinScenario, timedEvents: [], reactions: [] };
const DILNOZA = 0;
const AZIZ = 1;

describe("формула итогового балла", () => {
  const people = [
    { id: "a", name: "А" },
    { id: "b", name: "Б" },
  ];
  const samples = [
    [80, 40],
    [60, 20],
  ];

  it("считает 70% среднего по группе и 30% самого низкого участника", () => {
    const score = computeScore(people, samples, { groupWeight: 70, lowestWeight: 30 });
    expect(score.participantAverages.map((p) => p.average)).toEqual([70, 30]);
    expect(score.groupAverage).toBe(50);
    expect(score.lowest).toEqual({ participantId: "b", name: "Б", average: 30 });
    expect(score.groupContribution).toBe(35);
    expect(score.lowestContribution).toBe(9);
    expect(score.total).toBe(44);
  });

  it("берёт веса из сценария", () => {
    const score = computeScore(people, samples, { groupWeight: 50, lowestWeight: 50 });
    expect(score.weights).toEqual({ groupWeight: 50, lowestWeight: 50 });
    expect(score.total).toBe(40);
  });
});

describe("правила шкал", () => {
  it("на монологе каждые 5 секунд снимает у всех по 1", () => {
    expect(simulateRound(plain, [], 4).levels).toEqual([75, 75, 75, 75, 75, 75]);
    expect(simulateRound(plain, [], 5).levels).toEqual([74, 74, 74, 74, 74, 74]);
    expect(simulateRound(plain, [], 30).levels).toEqual([69, 69, 69, 69, 69, 69]);
  });

  it("не снижает шкалы, пока участник обдумывает ответ", () => {
    const ask: InstructorAction[] = [
      { atSec: 10, type: "ask", participantId: "aziz", question: "askExperience" },
    ];
    const waiting = simulateRound(plain, ask, 17);
    expect(waiting.pending).toEqual({ participantId: "aziz", answerAtSec: 18 });
    expect(waiting.levels).toEqual([73, 73, 73, 73, 73, 73]);
  });

  it("за ответ даёт ответившему +12, остальным +1", () => {
    const ask: InstructorAction[] = [
      { atSec: 10, type: "ask", participantId: "aziz", question: "askExperience" },
    ];
    const state = simulateRound(plain, ask, 18);
    expect(state.levels[AZIZ]).toBe(85);
    expect(state.levels[DILNOZA]).toBe(74);
    expect(state.pending).toBeNull();
  });

  it("за повторное обращение в течение 30 секунд даёт +4 вместо +12", () => {
    const ask = (atSec: number): InstructorAction => ({
      atSec,
      type: "ask",
      participantId: "dilnoza",
      question: "applyRule",
    });
    // второй вопрос через 20 с после первого: монолог 3–20 с даёт −3 → 75+12−3+4
    expect(simulateRound(plain, [ask(0), ask(20)], 23).levels[DILNOZA]).toBe(88);
    // второй вопрос через 40 с: монолог 3–40 с даёт −7 → 75+12−7+12
    expect(simulateRound(plain, [ask(0), ask(40)], 43).levels[DILNOZA]).toBe(92);
  });

  it("бонус за использование ответа даётся один раз на ответ", () => {
    const actions: InstructorAction[] = [
      { atSec: 0, type: "ask", participantId: "dilnoza", question: "askExperience" },
      { atSec: 3, type: "useAnswer", kind: "clarify" },
      { atSec: 4, type: "useAnswer", kind: "linkToTopic" },
    ];
    const state = simulateRound(plain, actions, 4);
    expect(state.levels[AZIZ]).toBe(75 + 1 + 4);
    expect(state.lastAnswer?.used).toBe(true);
  });

  it("групповое действие: всем +3, пауза 20 с, повтор не чаще раза в 45 с", () => {
    const actions: InstructorAction[] = [
      { atSec: 0, type: "group", kind: "miniCase" },
      { atSec: 30, type: "group", kind: "compareAnswers" },
    ];
    expect(simulateRound(plain, actions, 20).levels[AZIZ]).toBe(78);
    // второе действие на 30-й секунде отклонено; после паузы монолог 20–40 с даёт −4
    expect(simulateRound(plain, actions, 40).levels[AZIZ]).toBe(74);
    const later: InstructorAction[] = [...actions, { atSec: 45, type: "group", kind: "miniCase" }];
    expect(simulateRound(plain, later, 45).levels[AZIZ]).toBe(76);
  });

  it("держит шкалы в границах 0–100", () => {
    const high: Scenario = {
      ...plain,
      participants: plain.participants.map((p) => ({ ...p, startLevel: 98 })),
    };
    const state = simulateRound(
      high,
      [{ atSec: 0, type: "ask", participantId: "dilnoza", question: "askExperience" }],
      3,
    );
    expect(state.levels[DILNOZA]).toBe(100);

    const low: Scenario = {
      ...plain,
      participants: plain.participants.map((p) => ({ ...p, startLevel: 2 })),
      rules: { ...plain.rules, monologueDropAmount: 5 },
    };
    const drained = simulateRound(low, [], 60);
    expect(drained.levels).toEqual([0, 0, 0, 0, 0, 0]);
    expect(drained.samples.flat().every((level) => level >= 0 && level <= 100)).toBe(true);
  });

  it("фиксирует шкалы раз в секунду и заканчивает раунд по длительности", () => {
    const state = simulateRound(plain, [], 999);
    expect(state.timeSec).toBe(180);
    expect(state.finished).toBe(true);
    expect(state.samples).toHaveLength(181);
  });
});

describe("очередь событий", () => {
  it("публикует запланированную реплику в чат на своей секунде", () => {
    expect(simulateRound(builtinScenario, [], 39).chat).toHaveLength(0);
    const state = simulateRound(builtinScenario, [], 40);
    expect(state.chat).toEqual([
      { atSec: 40, author: "Дилноза", text: "Можно я отвечу? У меня как раз был такой случай!" },
    ]);
  });

  it("если подряд ответил один и тот же участник, другой пишет в чат", () => {
    const ask = (atSec: number, participantId: string): InstructorAction => ({
      atSec,
      type: "ask",
      participantId,
      question: "askExperience",
    });
    const same = simulateRound(builtinScenario, [ask(0, "dilnoza"), ask(5, "dilnoza")], 8);
    expect(same.chat).toEqual([
      { atSec: 8, author: "Тимур", text: "Я ещё над прошлым примером думаю" },
    ]);
    const different = simulateRound(builtinScenario, [ask(0, "dilnoza"), ask(5, "aziz")], 13);
    expect(different.chat).toHaveLength(0);
  });

  it("пишет журнал: время, адресат, действие, реакция", () => {
    const state = simulateRound(
      plain,
      [{ atSec: 2, type: "ask", participantId: "dilnoza", question: "applyRule" }],
      5,
    );
    expect(state.journal).toEqual([
      {
        atSec: 2,
        target: "Дилноза",
        action: "Попросить применить правило",
        reaction: plain.participants[DILNOZA]?.replies.applyRule,
      },
    ]);
  });
});

describe("три прогона на одной теме", () => {
  const ids = builtinScenario.participants.map((p) => p.id);
  const delays = builtinScenario.participants.map((p) => p.answerDelaySec);
  // Вопросы по кругу: каждому участнику по одному, раз в 25 секунд.
  const roundRobin: InstructorAction[] = ids.map((participantId, i) => ({
    atSec: 5 + i * 25,
    type: "ask",
    participantId,
    question: "askExperience",
  }));
  // Тот же разговор, но каждый ответ инструктор использует.
  const withUse: InstructorAction[] = roundRobin.flatMap((ask, i): InstructorAction[] => [
    ask,
    { atSec: ask.atSec + (delays[i] ?? 0) + 1, type: "useAnswer", kind: "linkToTopic" },
  ]);

  const scoreOf = (actions: InstructorAction[]) => {
    const state = simulateRound(builtinScenario, actions, builtinScenario.durationSec);
    return computeScore(builtinScenario.participants, state.samples, builtinScenario.scoring).total;
  };

  it("монолог — самый низкий балл, «по кругу» ниже, чем с использованием ответов", () => {
    const monologue = scoreOf([]);
    const circle = scoreOf(roundRobin);
    const conversation = scoreOf(withUse);
    expect(monologue).toBeLessThan(circle);
    expect(circle).toBeLessThan(conversation);
  });
});
