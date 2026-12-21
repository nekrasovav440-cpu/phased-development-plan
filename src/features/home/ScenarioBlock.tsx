import { useState } from "react";
import { IS_METHODOLOGIST } from "@/appMode";
import { Button } from "@/components/ui/button";
import { builtinScenario } from "@/features/attention-game/scenario/builtin";
import { FilePickButton } from "@/features/files/FilePickButton";
import { parseScenarioFile } from "@/features/files/scenarioSchema";
import { setCustomScenario, useCustomScenario } from "@/features/files/scenarioStore";
import { ErrorList } from "./ErrorList";

/** Действующий сценарий игры: загрузка файла (версия инструктора) и сброс на встроенный. */
export function ScenarioBlock() {
  const custom = useCustomScenario();
  const [errors, setErrors] = useState<string[]>([]);
  const active = custom ?? builtinScenario;

  return (
    <section className="rounded-2xl border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold">Сценарий игры</h2>
      <p className="mt-3 text-sm">
        {custom ? "Загружен сценарий" : "Действует встроенный сценарий"} «{active.title}»,{" "}
        <span className="font-semibold">версия правил v{active.version}</span>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {!IS_METHODOLOGIST && (
          <FilePickButton
            onText={(text) => {
              const parsed = parseScenarioFile(text);
              if (!parsed.ok) {
                // При ошибке действующий сценарий не меняется.
                setErrors(parsed.errors);
                return;
              }
              setErrors([]);
              setCustomScenario(parsed.value);
            }}
          >
            Загрузить сценарий
          </FilePickButton>
        )}
        {custom && (
          <Button
            variant="outline"
            onClick={() => {
              setErrors([]);
              setCustomScenario(null);
            }}
          >
            Сбросить на встроенный
          </Button>
        )}
      </div>
      <ErrorList title="Сценарий не загружен, действует прежний" errors={errors} />
    </section>
  );
}
