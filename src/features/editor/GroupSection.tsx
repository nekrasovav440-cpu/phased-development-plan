import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { Scenario } from "@/features/files/scenarioSchema";
import { MAX_PARTICIPANTS, MIN_PARTICIPANTS, resizeGroup, updateParticipant } from "./draftOps";
import { Field, NumberField } from "./Field";

const CHAT_TRAIT_HINT = "Влияет на поведение в чате, не на шкалы";

export function GroupSection({
  draft,
  onChange,
}: {
  draft: Scenario;
  onChange: (next: Scenario) => void;
}) {
  return (
    <div className="grid gap-4">
      <div className="max-w-xs">
        <NumberField
          label={`Количество участников (${MIN_PARTICIPANTS}–${MAX_PARTICIPANTS})`}
          value={draft.participants.length}
          min={MIN_PARTICIPANTS}
          max={MAX_PARTICIPANTS}
          onChange={(count) => onChange(resizeGroup(draft, count))}
        />
      </div>
      {draft.participants.map((participant, index) => (
        <fieldset
          key={participant.id}
          className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <legend className="px-1 text-sm font-semibold">Участник {index + 1}</legend>
          <Field label="Имя">
            <Input
              value={participant.name}
              onChange={(event) =>
                onChange(updateParticipant(draft, index, { name: event.target.value }))
              }
            />
          </Field>
          <NumberField
            label="Исходное внимание (0–100)"
            value={participant.startLevel}
            max={100}
            onChange={(startLevel) => onChange(updateParticipant(draft, index, { startLevel }))}
          />
          <NumberField
            label="Время на ответ, с"
            value={participant.answerDelaySec}
            onChange={(answerDelaySec) =>
              onChange(updateParticipant(draft, index, { answerDelaySec }))
            }
          />
          <Field label="Проявляет инициативу" hint={CHAT_TRAIT_HINT}>
            <Switch
              checked={participant.initiative}
              onCheckedChange={(initiative) =>
                onChange(updateParticipant(draft, index, { initiative }))
              }
            />
          </Field>
          <Field label="Предпочитает чат" hint={CHAT_TRAIT_HINT}>
            <Switch
              checked={participant.prefersChat}
              onCheckedChange={(prefersChat) =>
                onChange(updateParticipant(draft, index, { prefersChat }))
              }
            />
          </Field>
        </fieldset>
      ))}
    </div>
  );
}
