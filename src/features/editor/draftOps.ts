import type { Participant, Scenario } from "@/features/files/scenarioSchema";

// Операции над черновиком сценария, которые затрагивают несколько его частей.

export const MIN_PARTICIPANTS = 2;
export const MAX_PARTICIPANTS = 12;

function newParticipant(existing: readonly Participant[]): Participant {
  let number = existing.length + 1;
  while (existing.some((p) => p.id === `participant-${number}`)) number++;
  return {
    id: `participant-${number}`,
    name: `Участник ${number}`,
    startLevel: 75,
    initiative: false,
    prefersChat: false,
    answerDelaySec: 8,
    replies: {
      askExperience: "У меня был похожий случай…",
      applyRule: "Я бы ответил так…",
      chat: "Мой вариант ответа",
    },
  };
}

/** Меняет число участников; у удалённых убирает события и реакции. */
export function resizeGroup(draft: Scenario, requested: number): Scenario {
  const count = Math.min(MAX_PARTICIPANTS, Math.max(MIN_PARTICIPANTS, Math.round(requested)));
  const participants = draft.participants.slice(0, count);
  while (participants.length < count) participants.push(newParticipant(participants));
  const ids = new Set(participants.map((p) => p.id));
  return {
    ...draft,
    participants,
    timedEvents: draft.timedEvents.filter((event) => ids.has(event.participantId)),
    reactions: draft.reactions
      .map((reaction) => ({
        ...reaction,
        participantIds: reaction.participantIds.filter((id) => ids.has(id)),
      }))
      .filter((reaction) => reaction.participantIds.length > 0),
  };
}

export function updateParticipant(
  draft: Scenario,
  index: number,
  patch: Partial<Participant>,
): Scenario {
  return {
    ...draft,
    participants: draft.participants.map((p, i) => (i === index ? { ...p, ...patch } : p)),
  };
}

export function replaceAt<T>(items: readonly T[], index: number, item: T): T[] {
  return items.map((current, i) => (i === index ? item : current));
}

export function toggleIn<T>(items: readonly T[], item: T, on: boolean): T[] {
  const without = items.filter((current) => current !== item);
  return on ? [...without, item] : without;
}
