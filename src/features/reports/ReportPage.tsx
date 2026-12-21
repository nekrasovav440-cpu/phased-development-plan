import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { exportReportFile } from "@/features/files/fileIO";
import { useCurrentReport } from "./reportStore";
import { ReportView } from "./ReportView";

export function ReportPage() {
  const report = useCurrentReport();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      {report ? (
        <ReportView
          report={report}
          actions={
            <>
              <Button onClick={() => exportReportFile(report)}>Сохранить отчёт</Button>
              <Button variant="outline" asChild>
                <Link to="/game">Новая тренировка</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/">На главную</Link>
              </Button>
            </>
          }
        />
      ) : (
        <div className="rounded-xl border bg-card p-8 text-center shadow-xs">
          <h1 className="text-2xl font-semibold">Отчёт не открыт</h1>
          <p className="mt-2 text-muted-foreground">
            Пройдите тренировку или откройте сохранённый отчёт на главной странице.
          </p>
          <Button className="mt-5" asChild>
            <Link to="/">На главную</Link>
          </Button>
        </div>
      )}
    </main>
  );
}
