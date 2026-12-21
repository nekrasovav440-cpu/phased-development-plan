import { useState } from "react";
import { Button } from "@/components/ui/button";
import { exportScenarioFile } from "@/features/files/fileIO";
import { validateScenario, type Scenario } from "@/features/files/scenarioSchema";
import { setCustomScenario } from "@/features/files/scenarioStore";
import { ScoreBreakdownTable } from "@/features/reports/ScoreBreakdownTable";
import { checkSettings, type SettingsCheck } from "./checkSettings";
import { NumberField } from "./Field";

export function ReleaseSection({
  draft,
  dirty,
  onChange,
  onTrial,
}: {
  draft: Scenario;
  dirty: boolean;
  onChange: (next: Scenario) => void;
  onTrial: (scenario: Scenario) => void;
}) {
  const [errors, setErrors] = useState<string[]>([]);
  const [check, setCheck] = useState<SettingsCheck | null>(null);
  const [notice, setNotice] = useState("");

  // Любое действие выпуска сначала проверяет черновик общей схемой сценария.
  const withValid = (run: (scenario: Scenario) => void) => {
    const result = validateScenario(draft);
    setNotice("");
    if (!result.ok) {
      setErrors(result.errors);
      setCheck(null);
      return;
    }
    setErrors([]);
    run(result.value);
  };

  return (
    <div className="grid gap-6">
      <section className="rounded-xl border bg-card p-4">
        <h3 className="font-semibold">Проверка</h3>
        <div className="mt-3 flex flex-wrap gap-3">
          <Button onClick={() => withValid((scenario) => setCheck(checkSettings(scenario)))}>
            Проверить настройки
          </Button>
          <Button variant="outline" onClick={() => withValid(onTrial)}>
            Пробный прогон
          </Button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Проверка и пробный прогон работают с текущим черновиком, даже если он не сохранён.
        </p>

        {errors.length > 0 && (
          <div role="alert" className="mt-4 rounded-lg border border-destructive p-3 text-sm">
            <p className="font-semibold text-destructive">В черновике есть ошибки</p>
            <ul className="mt-1 list-disc pl-5">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {check && (
          <div className="mt-5 grid gap-5">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <caption className="mb-2 text-left text-muted-foreground">
                  Шкалы после каждого шага. Вопросы адресованы участнику: {check.subject}.
                </caption>
                <thead className="text-muted-foreground">
                  <tr className="border-b">
                    <th className="py-2 pr-3 font-medium">Шаг</th>
                    {draft.participants.map((participant) => (
                      <th key={participant.id} className="py-2 pr-3 font-medium">
                        {participant.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {check.steps.map((step) => (
                    <tr key={step.label} className="border-b last:border-0">
                      <td className="py-2 pr-3">{step.label}</td>
                      {step.levels.map((level, index) => (
                        <td key={index} className="py-2 pr-3">
                          {level}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h4 className="font-semibold">Разбивка балла за проверочную последовательность</h4>
              <ScoreBreakdownTable score={check.score} />
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border bg-card p-4">
        <h3 className="font-semibold">Выпуск</h3>
        <div className="mt-3 max-w-40">
          <NumberField
            label="Номер версии сценария"
            value={draft.version}
            min={1}
            onChange={(version) => onChange({ ...draft, version })}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            onClick={() =>
              withValid((scenario) => {
                setCustomScenario(scenario);
                setNotice(
                  `Копия сохранена: версия правил v${scenario.version}. Игра при следующем запуске возьмёт её.`,
                );
              })
            }
          >
            Сохранить копию
          </Button>
          <Button variant="outline" onClick={() => withValid(exportScenarioFile)}>
            Экспортировать файл
          </Button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
          {notice ||
            (dirty
              ? "Есть несохранённые изменения. Игра использует последнюю сохранённую копию."
              : "Черновик совпадает с сохранённой копией.")}
        </p>
      </section>
    </div>
  );
}
