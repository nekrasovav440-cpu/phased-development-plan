import { Button } from "@/components/ui/button";
import type { GroupAction, Scenario, UseAnswerAction } from "@/features/files/scenarioSchema";
import type { RoundState } from "../round/engine";
import { GROUP_LABELS, USE_ANSWER_LABELS } from "../scenario/labels";

/** Панель действий: работа с последним ответом и групповые действия. */
export function ActionPanel({
  scenario,
  state,
  disabled,
  onUseAnswer,
  onGroup,
}: {
  scenario: Scenario;
  state: RoundState;
  disabled: boolean;
  onUseAnswer: (kind: UseAnswerAction) => void;
  onGroup: (kind: GroupAction) => void;
}) {
  const answer = state.lastAnswer;
  const answerer = scenario.participants.find((p) => p.id === answer?.participantId);
  const busy = disabled || state.pending !== null;
  const cooldownLeft = Math.max(0, state.groupCooldownUntilSec - state.timeSec);

  return (
    <section className="rounded-xl border bg-card p-4 shadow-xs">
      <h2 className="text-lg font-semibold">Панель действий</h2>

      <div className="mt-3">
        <h3 className="text-sm font-medium text-muted-foreground">Использовать ответ</h3>
        {answer && answerer ? (
          <blockquote className="mt-2 rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">
            <span className="font-semibold">{answerer.name}:</span> {answer.text}
          </blockquote>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Нажмите на карточку участника и задайте вопрос — здесь появится ответ.
          </p>
        )}
        <div className="mt-2 grid gap-2">
          {scenario.actions.useAnswer.map((kind) => (
            <Button
              key={kind}
              size="sm"
              variant="outline"
              className="h-auto justify-start py-2 text-left whitespace-normal"
              disabled={busy || !answer || answer.used}
              onClick={() => onUseAnswer(kind)}
            >
              {USE_ANSWER_LABELS[kind]}
            </Button>
          ))}
        </div>
        {answer?.used && (
          <p className="mt-2 text-xs text-muted-foreground">Этот ответ уже использован.</p>
        )}
      </div>

      {scenario.actions.group.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-medium text-muted-foreground">Для всей группы</h3>
          <div className="mt-2 grid gap-2">
            {scenario.actions.group.map((kind) => (
              <Button
                key={kind}
                size="sm"
                className="h-auto justify-start py-2 text-left whitespace-normal"
                disabled={busy || cooldownLeft > 0}
                onClick={() => onGroup(kind)}
              >
                {GROUP_LABELS[kind]}
              </Button>
            ))}
          </div>
          {cooldownLeft > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              Групповое действие снова доступно через {cooldownLeft} с.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
