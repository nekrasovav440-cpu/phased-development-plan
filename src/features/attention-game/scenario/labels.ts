import type {
  GroupAction,
  IndividualAction,
  Reaction,
  UseAnswerAction,
} from "@/features/files/scenarioSchema";

// Подписи реализованных действий и условий. Редактор комбинирует только их.
export const INDIVIDUAL_LABELS: Record<IndividualAction, string> = {
  askExperience: "Спросить о прошлом опыте",
  applyRule: "Попросить применить правило",
};

export const USE_ANSWER_LABELS: Record<UseAnswerAction, string> = {
  clarify: "Уточнить мысль",
  linkToTopic: "Связать с темой",
  passToOther: "Передать другому участнику для обсуждения",
};

export const GROUP_LABELS: Record<GroupAction, string> = {
  collectInChat: "Собрать варианты в чате",
  miniCase: "Дать всем время на мини-кейс",
  compareAnswers: "Предложить сравнить два ответа",
};

export const REACTION_CONDITION_LABELS: Record<Reaction["when"], string> = {
  repeatAnswer: "Если подряд ответил один и тот же участник",
  silence: "Если инструктор долго ничего не делает",
};

export const GROUP_TARGET = "Вся группа";
