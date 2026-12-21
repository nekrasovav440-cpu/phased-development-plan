import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { scenarioChecksum, shortChecksum } from "@/features/files/scenarioChecksum";
import type { Scenario } from "@/features/files/scenarioSchema";
import { useCustomScenario } from "@/features/files/scenarioStore";
import { buildReport } from "@/features/reports/buildReport";
import { addAttempt, setCurrentReport } from "@/features/reports/reportStore";
import { cn } from "@/lib/utils";
import { builtinScenario } from "../scenario/builtin";
import { formatClock } from "./formatClock";
import { RoundScreen } from "./RoundScreen";

/** Выбор сценария → занятие → переход к отчёту. */
export function GamePage() {
  const navigate = useNavigate();
  const custom = useCustomScenario();
  const [useCustom, setUseCustom] = useState(false);
  const [playing, setPlaying] = useState<Scenario | null>(null);

  if (playing) {
    return (
      <RoundScreen
        scenario={playing}
        onFinish={(state) => {
          const report = buildReport(playing, state, new Date());
          addAttempt(report);
          setCurrentReport(report);
          void navigate({ to: "/report" });
        }}
      />
    );
  }

  const options: { scenario: Scenario; source: string; custom: boolean }[] = [
    { scenario: builtinScenario, source: "Встроенный сценарий", custom: false },
  ];
  if (custom) options.push({ scenario: custom, source: "Загруженный сценарий", custom: true });
  const selected = useCustom && custom ? custom : builtinScenario;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm text-primary underline-offset-4 hover:underline">
        ← На главную
      </Link>
      <h1 className="mt-4 text-3xl font-semibold">Внимание группы</h1>
      <p className="mt-2 text-muted-foreground">
        Объясняйте тему вслух, а на экране удерживайте внимание виртуальной группы: задавайте
        вопросы участникам, используйте их ответы и давайте задания всем.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Выберите сценарий</h2>
      <div role="radiogroup" aria-label="Сценарий" className="mt-3 grid gap-3">
        {options.map((option) => {
          const active = option.scenario === selected;
          return (
            <button
              key={option.source}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setUseCustom(option.custom)}
              className={cn(
                "cursor-pointer rounded-xl border bg-card p-4 text-left shadow-xs",
                active && "border-primary ring-1 ring-primary",
              )}
            >
              <span className="text-xs text-muted-foreground">{option.source}</span>
              <span className="block text-lg font-semibold">«{option.scenario.title}»</span>
            </button>
          );
        })}
      </div>

      <dl className="mt-6 grid gap-x-6 gap-y-3 rounded-xl border bg-card p-5 shadow-xs sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="text-sm text-muted-foreground">Тема</dt>
          <dd className="font-medium">{selected.topic}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Участников</dt>
          <dd className="font-medium">{selected.participants.length}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Длительность</dt>
          <dd className="font-medium">{formatClock(selected.durationSec)} мин</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Версия правил</dt>
          <dd className="font-medium">
            v{selected.version} · контрольная сумма {shortChecksum(scenarioChecksum(selected))}
          </dd>
        </div>
      </dl>

      <Button size="lg" className="mt-6" onClick={() => setPlaying(selected)}>
        Начать занятие
      </Button>
    </main>
  );
}
