import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  GROUP_LABELS,
  INDIVIDUAL_LABELS,
  USE_ANSWER_LABELS,
} from "@/features/attention-game/scenario/labels";
import {
  GROUP_ACTIONS,
  INDIVIDUAL_ACTIONS,
  USE_ANSWER_ACTIONS,
  type Scenario,
} from "@/features/files/scenarioSchema";
import { replaceAt, toggleIn } from "./draftOps";
import { Field, NumberField } from "./Field";
import { ParticipantSelect } from "./ParticipantSelect";

function ActionChecks<T extends string>({
  title,
  all,
  labels,
  enabled,
  onChange,
}: {
  title: string;
  all: readonly T[];
  labels: Record<T, string>;
  enabled: readonly T[];
  onChange: (next: T[]) => void;
}) {
  return (
    <div>
      <h4 className="text-sm text-muted-foreground">{title}</h4>
      <div className="mt-2 grid gap-2">
        {all.map((action) => (
          <Label key={action} className="flex items-center gap-2 font-normal">
            <Checkbox
              checked={enabled.includes(action)}
              onCheckedChange={(checked) =>
                // сохраняем порядок действий как в общем списке
                onChange(all.filter((a) => toggleIn(enabled, action, checked === true).includes(a)))
              }
            />
            {labels[action]}
          </Label>
        ))}
      </div>
    </div>
  );
}

export function LessonSection({
  draft,
  onChange,
}: {
  draft: Scenario;
  onChange: (next: Scenario) => void;
}) {
  const setActions = (patch: Partial<Scenario["actions"]>) =>
    onChange({ ...draft, actions: { ...draft.actions, ...patch } });
  const firstId = draft.participants[0]?.id ?? "";

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Название сценария">
          <Input
            value={draft.title}
            onChange={(event) => onChange({ ...draft, title: event.target.value })}
          />
        </Field>
        <NumberField
          label="Длительность раунда, с"
          value={draft.durationSec}
          min={10}
          onChange={(durationSec) => onChange({ ...draft, durationSec })}
        />
        <div className="sm:col-span-2">
          <Field label="Тема занятия">
            <Input
              value={draft.topic}
              onChange={(event) => onChange({ ...draft, topic: event.target.value })}
            />
          </Field>
        </div>
      </div>

      <section className="rounded-xl border bg-card p-4">
        <h3 className="font-semibold">Доступные действия инструктора</h3>
        <div className="mt-3 grid gap-5 md:grid-cols-3">
          <ActionChecks
            title="Вопрос участнику"
            all={INDIVIDUAL_ACTIONS}
            labels={INDIVIDUAL_LABELS}
            enabled={draft.actions.individual}
            onChange={(individual) => setActions({ individual })}
          />
          <ActionChecks
            title="Использовать ответ"
            all={USE_ANSWER_ACTIONS}
            labels={USE_ANSWER_LABELS}
            enabled={draft.actions.useAnswer}
            onChange={(useAnswer) => setActions({ useAnswer })}
          />
          <ActionChecks
            title="Для всей группы"
            all={GROUP_ACTIONS}
            labels={GROUP_LABELS}
            enabled={draft.actions.group}
            onChange={(group) => setActions({ group })}
          />
        </div>
      </section>

      <section className="rounded-xl border bg-card p-4">
        <h3 className="font-semibold">События по времени: сообщение в чат</h3>
        <div className="mt-3 grid gap-3">
          {draft.timedEvents.map((event, index) => (
            <div
              key={index}
              className="grid items-end gap-3 sm:grid-cols-[7rem_12rem_minmax(0,1fr)_auto]"
            >
              <NumberField
                label="Секунда"
                value={event.atSec}
                onChange={(atSec) =>
                  onChange({
                    ...draft,
                    timedEvents: replaceAt(draft.timedEvents, index, { ...event, atSec }),
                  })
                }
              />
              <Field label="Кто пишет">
                <ParticipantSelect
                  participants={draft.participants}
                  value={event.participantId}
                  onChange={(participantId) =>
                    onChange({
                      ...draft,
                      timedEvents: replaceAt(draft.timedEvents, index, { ...event, participantId }),
                    })
                  }
                />
              </Field>
              <Field label="Текст сообщения">
                <Input
                  value={event.text}
                  onChange={(e) =>
                    onChange({
                      ...draft,
                      timedEvents: replaceAt(draft.timedEvents, index, {
                        ...event,
                        text: e.target.value,
                      }),
                    })
                  }
                />
              </Field>
              <Button
                variant="outline"
                onClick={() =>
                  onChange({
                    ...draft,
                    timedEvents: draft.timedEvents.filter((_, i) => i !== index),
                  })
                }
              >
                Удалить
              </Button>
            </div>
          ))}
        </div>
        <Button
          className="mt-4"
          variant="secondary"
          onClick={() =>
            onChange({
              ...draft,
              timedEvents: [
                ...draft.timedEvents,
                { atSec: 60, participantId: firstId, text: "Новое сообщение" },
              ],
            })
          }
        >
          Добавить событие
        </Button>
      </section>
    </div>
  );
}
