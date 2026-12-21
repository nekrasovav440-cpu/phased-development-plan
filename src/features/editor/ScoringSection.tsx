import type { Rules, Scenario } from "@/features/files/scenarioSchema";
import { NumberField } from "./Field";

const RULE_FIELDS: { key: keyof Rules; label: string; min?: number }[] = [
  { key: "monologueDropEverySec", label: "Монолог: снижение каждые, с", min: 1 },
  { key: "monologueDropAmount", label: "Монолог: на сколько снижается" },
  { key: "answerBonus", label: "Ответ: бонус ответившему" },
  { key: "answerBonusOthers", label: "Ответ: бонус остальным" },
  { key: "repeatWindowSec", label: "Повторное обращение: окно, с" },
  { key: "repeatAnswerBonus", label: "Повторное обращение: бонус за ответ" },
  { key: "useAnswerBonus", label: "Использование ответа: бонус группе" },
  { key: "groupActionBonus", label: "Групповое действие: бонус всем" },
  { key: "groupActionPauseSec", label: "Групповое действие: пауза снижения, с" },
  { key: "groupActionCooldownSec", label: "Групповое действие: повтор не чаще, с" },
];

function clampWeight(value: number) {
  return Math.min(100, Math.max(0, value));
}

export function ScoringSection({
  draft,
  onChange,
}: {
  draft: Scenario;
  onChange: (next: Scenario) => void;
}) {
  // При изменении одного веса второй пересчитывается до 100%.
  const setGroupWeight = (value: number) => {
    const groupWeight = clampWeight(value);
    onChange({ ...draft, scoring: { groupWeight, lowestWeight: 100 - groupWeight } });
  };
  const setLowestWeight = (value: number) => {
    const lowestWeight = clampWeight(value);
    onChange({ ...draft, scoring: { groupWeight: 100 - lowestWeight, lowestWeight } });
  };

  return (
    <div className="grid gap-6">
      <section className="rounded-xl border bg-card p-4">
        <h3 className="font-semibold">Скорость снижения шкал и бонусы</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RULE_FIELDS.map((field) => (
            <NumberField
              key={field.key}
              label={field.label}
              value={draft.rules[field.key]}
              {...(field.min === undefined ? {} : { min: field.min })}
              onChange={(value) =>
                onChange({ ...draft, rules: { ...draft.rules, [field.key]: value } })
              }
            />
          ))}
        </div>
      </section>
      <section className="rounded-xl border bg-card p-4">
        <h3 className="font-semibold">Веса итогового балла (в сумме 100%)</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <NumberField
            label="Вес среднего уровня группы, %"
            value={draft.scoring.groupWeight}
            max={100}
            onChange={setGroupWeight}
          />
          <NumberField
            label="Вес самого низкого участника, %"
            value={draft.scoring.lowestWeight}
            max={100}
            onChange={setLowestWeight}
          />
        </div>
      </section>
    </div>
  );
}
