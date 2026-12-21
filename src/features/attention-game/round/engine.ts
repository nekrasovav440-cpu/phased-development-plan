import type { JournalEntry } from "@/features/files/reportSchema";
import type {
  GroupAction,
  IndividualAction,
  Scenario,
  UseAnswerAction,
} from "@/features/files/scenarioSchema";
import { applyAnswer, isRepeatAddress, monologueSecond, shiftAll } from "../rules/scales";
import {
  GROUP_LABELS,
  GROUP_TARGET,
  INDIVIDUAL_LABELS,
  USE_ANSWER_LABELS,
} from "../scenario/labels";
import { dueTimedEvents, triggeredReactions, type ChatEvent } from "./eventQueue";

// Движок раунда не знает про интерфейс и часы: по сценарию, журналу действий инструктора
// и явному времени он заново вычисляет состояние шкал. Таймеры живут только в интерфейсе.

export type InstructorAction =
  | { atSec: number; type: "ask"; participantId: string; question: IndividualAction }
  | { atSec: number; type: "useAnswer"; kind: UseAnswerAction }
  | { atSec: number; type: "group"; kind: GroupAction };

export interface ChatMessage {
  atSec: number;
  author: string;
  text: string;
}

export interface RoundState {
  timeSec: number;
  finished: boolean;
  /** Шкалы по индексу участника сценария. */
  levels: number[];
  /** Снимки шкал раз в секунду, начиная с нулевой. */
  samples: number[][];
  journal: JournalEntry[];
  chat: ChatMessage[];
  pending: { participantId: string; answerAtSec: number } | null;
  lastAnswer: { participantId: string; text: string; atSec: number; used: boolean } | null;
  pausedUntilSec: number;
  groupCooldownUntilSec: number;
}

export function simulateRound(
  scenario: Scenario,
  actions: readonly InstructorAction[],
  untilSec: number,
): RoundState {
  const { participants, rules } = scenario;
  const endSec = Math.max(0, Math.min(Math.floor(untilSec), scenario.durationSec));
  const indexOf = (id: string) => participants.findIndex((p) => p.id === id);

  let levels = participants.map((p) => p.startLevel);
  let secondsSinceDrop = 0;
  let lastActionSec = 0;
  let previousAnswererId: string | null = null;
  const lastAskSec = new Map<string, number>();
  let pendingMeta: { question: IndividualAction; repeat: boolean; entry: JournalEntry } | null =
    null;

  const state: RoundState = {
    timeSec: endSec,
    finished: endSec >= scenario.durationSec,
    levels,
    samples: [],
    journal: [],
    chat: [],
    pending: null,
    lastAnswer: null,
    pausedUntilSec: 0,
    groupCooldownUntilSec: 0,
  };

  const postChat = (atSec: number, events: ChatEvent[], action: string) => {
    for (const event of events) {
      state.chat.push({ atSec, author: event.name, text: event.text });
      state.journal.push({ atSec, target: event.name, action, reaction: event.text });
    }
  };

  const startPause = (untilPauseSec: number) => {
    state.pausedUntilSec = Math.max(state.pausedUntilSec, untilPauseSec);
    secondsSinceDrop = 0;
  };

  const resolveAnswer = (sec: number) => {
    if (!state.pending || !pendingMeta || state.pending.answerAtSec !== sec) return;
    const index = indexOf(state.pending.participantId);
    const participant = participants[index];
    if (!participant) return;
    const text = participant.replies[pendingMeta.question];
    levels = applyAnswer(levels, index, rules, pendingMeta.repeat);
    pendingMeta.entry.reaction = participant.prefersChat ? `Ответ в чате: ${text}` : text;
    if (participant.prefersChat) state.chat.push({ atSec: sec, author: participant.name, text });
    state.lastAnswer = { participantId: participant.id, text, atSec: sec, used: false };
    if (previousAnswererId === participant.id) {
      postChat(
        sec,
        triggeredReactions(scenario, { when: "repeatAnswer", answererId: participant.id }),
        "Реакция на повторный ответ",
      );
    }
    previousAnswererId = participant.id;
    state.pending = null;
    pendingMeta = null;
  };

  const applyAction = (action: InstructorAction, sec: number) => {
    if (state.pending) return; // пока участник отвечает, новые действия не принимаются
    if (action.type === "ask") {
      const participant = participants[indexOf(action.participantId)];
      if (!participant || !scenario.actions.individual.includes(action.question)) return;
      const entry: JournalEntry = {
        atSec: sec,
        target: participant.name,
        action: INDIVIDUAL_LABELS[action.question],
        reaction: "Не успел ответить до конца раунда",
      };
      state.journal.push(entry);
      pendingMeta = {
        question: action.question,
        repeat: isRepeatAddress(rules, lastAskSec.get(participant.id), sec),
        entry,
      };
      lastAskSec.set(participant.id, sec);
      state.pending = {
        participantId: participant.id,
        answerAtSec: sec + participant.answerDelaySec,
      };
      startPause(state.pending.answerAtSec);
      lastActionSec = sec;
      resolveAnswer(sec); // задержка 0 секунд — ответ сразу
    } else if (action.type === "useAnswer") {
      const answer = state.lastAnswer;
      if (!answer || answer.used || !scenario.actions.useAnswer.includes(action.kind)) return;
      const answerer = participants[indexOf(answer.participantId)];
      if (!answerer) return;
      let reaction = `${answerer.name} уточняет свою мысль`;
      if (action.kind === "linkToTopic") reaction = "Группа видит связь ответа с темой";
      if (action.kind === "passToOther") {
        // Обсуждение подхватывает самый «отключившийся» из остальных.
        const other = participants
          .map((p, i) => ({ name: p.name, id: p.id, level: levels[i] ?? 0 }))
          .filter((p) => p.id !== answerer.id)
          .sort((a, b) => a.level - b.level)[0];
        reaction = other ? `${other.name} подхватывает обсуждение` : "Группа обсуждает ответ";
      }
      levels = shiftAll(levels, rules.useAnswerBonus);
      answer.used = true;
      state.journal.push({
        atSec: sec,
        target: answerer.name,
        action: USE_ANSWER_LABELS[action.kind],
        reaction,
      });
      lastActionSec = sec;
    } else {
      if (sec < state.groupCooldownUntilSec || !scenario.actions.group.includes(action.kind)) {
        return;
      }
      levels = shiftAll(levels, rules.groupActionBonus);
      startPause(sec + rules.groupActionPauseSec);
      state.groupCooldownUntilSec = sec + rules.groupActionCooldownSec;
      let reaction = "Группа работает над мини-кейсом";
      if (action.kind === "compareAnswers") reaction = "Группа сравнивает два ответа";
      if (action.kind === "collectInChat") {
        const writers = participants.filter((p) => p.initiative || p.prefersChat);
        for (const writer of writers) {
          state.chat.push({ atSec: sec, author: writer.name, text: writer.replies.chat });
        }
        reaction =
          writers.length > 0
            ? `В чат написали: ${writers.map((w) => w.name).join(", ")}`
            : "В чате пока тишина";
      }
      state.journal.push({
        atSec: sec,
        target: GROUP_TARGET,
        action: GROUP_LABELS[action.kind],
        reaction,
      });
      lastActionSec = sec;
    }
  };

  for (let sec = 0; sec <= endSec; sec++) {
    // Секунда (sec-1, sec] считается монологом, если на её начало пауза уже закончилась.
    if (sec > 0 && sec - 1 >= state.pausedUntilSec) {
      const step = monologueSecond(levels, secondsSinceDrop, rules);
      levels = step.levels;
      secondsSinceDrop = step.secondsSinceDrop;
    }
    resolveAnswer(sec);
    for (const action of actions) {
      if (Math.floor(action.atSec) === sec) applyAction(action, sec);
    }
    postChat(sec, dueTimedEvents(scenario, sec), "Сообщение в чат по сценарию");
    if (sec > lastActionSec) {
      postChat(
        sec,
        triggeredReactions(scenario, { when: "silence", silenceSec: sec - lastActionSec }),
        "Реакция на долгий монолог",
      );
    }
    state.samples.push([...levels]);
  }

  state.levels = levels;
  return state;
}
