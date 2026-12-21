import { Button } from "@/components/ui/button";
import type {
  IndividualAction,
  Participant,
  UseAnswerAction,
} from "@/features/files/scenarioSchema";
import { INDIVIDUAL_LABELS, USE_ANSWER_LABELS } from "../scenario/labels";

const ITEM = "h-auto justify-start py-2 text-left whitespace-normal";

/** Меню плитки: вопросы участнику и работа с его последним ответом. */
export function ParticipantMenu({
  participant,
  thinking,
  canAsk,
  questions,
  answer,
  useAnswerKinds,
  canUseAnswer,
  onAsk,
  onUseAnswer,
}: {
  participant: Participant;
  thinking: boolean;
  canAsk: boolean;
  questions: readonly IndividualAction[];
  /** Последний ответ, если его дал этот участник. */
  answer: { text: string; used: boolean } | null;
  useAnswerKinds: readonly UseAnswerAction[];
  canUseAnswer: boolean;
  onAsk: (question: IndividualAction) => void;
  onUseAnswer: (kind: UseAnswerAction) => void;
}) {
  return (
    <div className="grid gap-2">
      <p className="text-sm font-semibold">{participant.name}</p>
      {questions.map((question) => (
        <Button
          key={question}
          size="sm"
          variant="secondary"
          className={ITEM}
          disabled={!canAsk}
          onClick={() => onAsk(question)}
        >
          {INDIVIDUAL_LABELS[question]}
        </Button>
      ))}
      {thinking && <p className="text-xs text-muted-foreground">Обдумывает ответ…</p>}
      {answer && (
        <>
          <blockquote className="mt-1 rounded-lg bg-muted px-3 py-2 text-sm">
            <span className="font-semibold">{participant.name}:</span> {answer.text}
          </blockquote>
          {answer.used ? (
            <p className="text-xs text-muted-foreground">Этот ответ уже использован.</p>
          ) : (
            useAnswerKinds.map((kind) => (
              <Button
                key={kind}
                size="sm"
                variant="outline"
                className={ITEM}
                disabled={!canUseAnswer}
                onClick={() => onUseAnswer(kind)}
              >
                {USE_ANSWER_LABELS[kind]}
              </Button>
            ))
          )}
        </>
      )}
    </div>
  );
}
