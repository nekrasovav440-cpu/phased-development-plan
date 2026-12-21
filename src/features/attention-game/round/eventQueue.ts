import type { Scenario } from "@/features/files/scenarioSchema";

// Очередь событий: реплики по времени и реакции «если — то» на решения инструктора.

export interface ChatEvent {
  participantId: string;
  name: string;
  text: string;
}

export type ReactionTrigger =
  { when: "repeatAnswer"; answererId: string } | { when: "silence"; silenceSec: number };

function nameOf(scenario: Scenario, participantId: string): string {
  return scenario.participants.find((p) => p.id === participantId)?.name ?? participantId;
}

export function dueTimedEvents(scenario: Scenario, atSec: number): ChatEvent[] {
  return scenario.timedEvents
    .filter((event) => event.atSec === atSec)
    .map((event) => ({
      participantId: event.participantId,
      name: nameOf(scenario, event.participantId),
      text: event.text,
    }));
}

export function triggeredReactions(scenario: Scenario, trigger: ReactionTrigger): ChatEvent[] {
  const events: ChatEvent[] = [];
  for (const reaction of scenario.reactions) {
    if (reaction.when !== trigger.when) continue;
    if (
      reaction.when === "silence" &&
      trigger.when === "silence" &&
      reaction.afterSec !== trigger.silenceSec
    ) {
      continue;
    }
    for (const participantId of reaction.participantIds) {
      // Тот, кто только что отвечал, сам на себя не реагирует.
      if (trigger.when === "repeatAnswer" && participantId === trigger.answererId) continue;
      events.push({ participantId, name: nameOf(scenario, participantId), text: reaction.text });
    }
  }
  return events;
}
