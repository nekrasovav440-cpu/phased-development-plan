import { Link } from "@tanstack/react-router";
import { IS_METHODOLOGIST } from "@/appMode";
import { Button } from "@/components/ui/button";
import { ReportsBlock } from "./ReportsBlock";
import { ScenarioBlock } from "./ScenarioBlock";
import { SkillCard } from "./SkillCard";

export function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <p className="text-sm text-muted-foreground">
            {IS_METHODOLOGIST ? "Версия методолога" : "Версия инструктора"}
          </p>
          <h1 className="mt-1 text-4xl font-semibold sm:text-5xl">Практикум инструктора</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Тренажёр навыков для будущих онлайн-инструкторов. Работает без интернета, результаты
            сохраняются в файлы.
          </p>
        </div>
        {IS_METHODOLOGIST && (
          <Button variant="outline" asChild>
            <Link to="/admin">Админ-панель</Link>
          </Button>
        )}
      </header>

      <div className="mt-10">
        <SkillCard
          title="Внимание группы"
          description="Проведение занятия с виртуальными участниками: удерживайте внимание каждого, пока объясняете тему."
          action={
            <Button size="lg" asChild>
              <Link to="/game">Начать тренировку</Link>
            </Button>
          }
        />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <ReportsBlock />
        <ScenarioBlock />
      </div>
    </main>
  );
}
