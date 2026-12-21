import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  INDIVIDUAL_LABELS,
  REACTION_CONDITION_LABELS,
} from "@/features/attention-game/scenario/labels";
import type { Participant, Reaction, Scenario } from "@/features/files/scenarioSchema";
import { replaceAt, toggleIn, updateParticipant } from "./draftOps";
import { Field, NumberField } from "./Field";

const DEFAULT_SILENCE_SEC = 45;

function withCondition(reaction: Reaction, when: Reaction["when"]): Reaction {
  const { participantIds, text } = reaction;
  return when === "silence"
    ? { when, afterSec: DEFAULT_SILENCE_SEC, participantIds, text }
    : { when, participantIds, text };
}

export function ReactionsSection({
  draft,
  onChange,
}: {
  draft: Scenario;
  onChange: (next: Scenario) => void;
}) {
  const setReply = (
    index: number,
    participant: Participant,
    patch: Partial<Participant["replies"]>,
  ) => onChange(updateParticipant(draft, index, { replies: { ...participant.replies, ...patch } }));
  const setReaction = (index: number, reaction: Reaction) =>
    onChange({ ...draft, reactions: replaceAt(draft.reactions, index, reaction) });

  return (
    <div className="grid gap-6">
      <section className="grid gap-4">
        <h3 className="font-semibold">Реплики и задержка ответа</h3>
        {draft.participants.map((participant, index) => (
          <fieldset key={participant.id} className="grid gap-3 rounded-xl border bg-card p-4">
            <legend className="px-1 text-sm font-semibold">{participant.name}</legend>
            <div className="max-w-40">
              <NumberField
                label="Задержка ответа, с"
                value={participant.answerDelaySec}
                onChange={(answerDelaySec) =>
                  onChange(updateParticipant(draft, index, { answerDelaySec }))
                }
              />
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <Field label={`Ответ на «${INDIVIDUAL_LABELS.askExperience}»`}>
                <Textarea
                  rows={4}
                  value={participant.replies.askExperience}
                  onChange={(e) => setReply(index, participant, { askExperience: e.target.value })}
                />
              </Field>
              <Field label={`Ответ на «${INDIVIDUAL_LABELS.applyRule}»`}>
                <Textarea
                  rows={4}
                  value={participant.replies.applyRule}
                  onChange={(e) => setReply(index, participant, { applyRule: e.target.value })}
                />
              </Field>
              <Field label="Вариант в чат (когда собираем варианты)">
                <Textarea
                  rows={4}
                  value={participant.replies.chat}
                  onChange={(e) => setReply(index, participant, { chat: e.target.value })}
                />
              </Field>
            </div>
          </fieldset>
        ))}
      </section>

      <section className="grid gap-4">
        <h3 className="font-semibold">Правила «если — то»</h3>
        {draft.reactions.map((reaction, index) => (
          <div key={index} className="grid gap-3 rounded-xl border bg-card p-4">
            <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto]">
              <Field label="Если">
                <Select
                  value={reaction.when}
                  onValueChange={(when) =>
                    setReaction(index, withCondition(reaction, when as Reaction["when"]))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(REACTION_CONDITION_LABELS).map(([when, label]) => (
                      <SelectItem key={when} value={when}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              {reaction.when === "silence" ? (
                <NumberField
                  label="Дольше, с"
                  value={reaction.afterSec}
                  min={1}
                  onChange={(afterSec) => setReaction(index, { ...reaction, afterSec })}
                />
              ) : (
                <span />
              )}
              <Button
                variant="outline"
                onClick={() =>
                  onChange({ ...draft, reactions: draft.reactions.filter((_, i) => i !== index) })
                }
              >
                Удалить
              </Button>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">То в чат пишут</p>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {draft.participants.map((participant) => (
                  <Label key={participant.id} className="flex items-center gap-2 font-normal">
                    <Checkbox
                      checked={reaction.participantIds.includes(participant.id)}
                      onCheckedChange={(checked) =>
                        setReaction(index, {
                          ...reaction,
                          participantIds: toggleIn(
                            reaction.participantIds,
                            participant.id,
                            checked === true,
                          ),
                        })
                      }
                    />
                    {participant.name}
                  </Label>
                ))}
              </div>
            </div>
            <Field label="Текст реакции">
              <Input
                value={reaction.text}
                onChange={(e) => setReaction(index, { ...reaction, text: e.target.value })}
              />
            </Field>
          </div>
        ))}
        <div>
          <Button
            variant="secondary"
            onClick={() =>
              onChange({
                ...draft,
                reactions: [
                  ...draft.reactions,
                  {
                    when: "repeatAnswer",
                    participantIds: draft.participants.slice(-1).map((p) => p.id),
                    text: "Новая реакция",
                  },
                ],
              })
            }
          >
            Добавить правило
          </Button>
        </div>
      </section>
    </div>
  );
}
