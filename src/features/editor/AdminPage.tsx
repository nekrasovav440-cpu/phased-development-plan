import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { builtinScenario } from "@/features/attention-game/scenario/builtin";
import { RoundScreen } from "@/features/attention-game/screen/RoundScreen";
import type { Report } from "@/features/files/reportSchema";
import type { Scenario } from "@/features/files/scenarioSchema";
import { getCustomScenario, useCustomScenario } from "@/features/files/scenarioStore";
import { buildReport } from "@/features/reports/buildReport";
import { ReportView } from "@/features/reports/ReportView";
import { GroupSection } from "./GroupSection";
import { LessonSection } from "./LessonSection";
import { ReactionsSection } from "./ReactionsSection";
import { ReleaseSection } from "./ReleaseSection";
import { ScoringSection } from "./ScoringSection";

type Trial = { scenario: Scenario; report: Report | null };

/** Админ-панель методолога: редактор сценариев игры «Внимание группы». */
export function AdminPage() {
  const saved = useCustomScenario() ?? builtinScenario;
  const [draft, setDraft] = useState<Scenario>(builtinScenario);
  const [trial, setTrial] = useState<Trial | null>(null);

  useEffect(() => {
    const stored = getCustomScenario();
    if (stored) setDraft(stored);
  }, []);

  if (trial && !trial.report) {
    return (
      <RoundScreen
        scenario={trial.scenario}
        onFinish={(state) =>
          setTrial({ ...trial, report: buildReport(trial.scenario, state, new Date()) })
        }
      />
    );
  }

  if (trial?.report) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="mb-4 text-sm text-muted-foreground">
          Пробный прогон черновика. В список попыток он не попадает.
        </p>
        <ReportView
          report={trial.report}
          actions={<Button onClick={() => setTrial(null)}>Вернуться в редактор</Button>}
        />
      </main>
    );
  }

  const section = { draft, onChange: setDraft };
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="text-sm text-primary underline-offset-4 hover:underline">
        ← На главную
      </Link>
      <h1 className="mt-4 text-3xl font-semibold">Админ-панель</h1>
      <p className="mt-2 text-muted-foreground">
        Редактор сценария игры «Внимание группы»: «{draft.title}», версия правил v{draft.version}
      </p>

      <Tabs defaultValue="group" className="mt-6">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="group">1. Состав группы</TabsTrigger>
          <TabsTrigger value="lesson">2. Ход занятия</TabsTrigger>
          <TabsTrigger value="reactions">3. Реакции персонажей</TabsTrigger>
          <TabsTrigger value="scoring">4. Оценка</TabsTrigger>
          <TabsTrigger value="release">5. Проверка и выпуск</TabsTrigger>
        </TabsList>
        <TabsContent value="group" className="mt-4">
          <GroupSection {...section} />
        </TabsContent>
        <TabsContent value="lesson" className="mt-4">
          <LessonSection {...section} />
        </TabsContent>
        <TabsContent value="reactions" className="mt-4">
          <ReactionsSection {...section} />
        </TabsContent>
        <TabsContent value="scoring" className="mt-4">
          <ScoringSection {...section} />
        </TabsContent>
        <TabsContent value="release" className="mt-4">
          <ReleaseSection
            {...section}
            dirty={JSON.stringify(draft) !== JSON.stringify(saved)}
            onTrial={(scenario) => setTrial({ scenario, report: null })}
          />
        </TabsContent>
      </Tabs>
    </main>
  );
}
