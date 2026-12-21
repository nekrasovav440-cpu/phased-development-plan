import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { FilePickButton } from "@/features/files/FilePickButton";
import { parseReportFile } from "@/features/files/reportSchema";
import { setCurrentReport, useAttempts } from "@/features/reports/reportStore";
import { ErrorList } from "./ErrorList";

/** Открытие сохранённого отчёта из файла и список последних реальных попыток. */
export function ReportsBlock() {
  const navigate = useNavigate();
  const attempts = useAttempts();
  const [errors, setErrors] = useState<string[]>([]);

  return (
    <section className="rounded-2xl border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold">Отчёты</h2>
      <div className="mt-4">
        <FilePickButton
          onText={(text) => {
            const parsed = parseReportFile(text);
            if (!parsed.ok) {
              setErrors(parsed.errors);
              return;
            }
            setErrors([]);
            setCurrentReport(parsed.value);
            void navigate({ to: "/report" });
          }}
        >
          Открыть сохранённый отчёт
        </FilePickButton>
      </div>
      <ErrorList title="Файл отчёта не открыт" errors={errors} />

      <h3 className="mt-6 text-sm font-medium text-muted-foreground">Последние попытки</h3>
      {attempts.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Пока нет ни одной попытки.</p>
      ) : (
        <ul className="mt-2 divide-y">
          {attempts.map((attempt) => (
            <li key={attempt.date}>
              <button
                type="button"
                className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-left text-sm hover:text-primary"
                onClick={() => {
                  setCurrentReport(attempt);
                  void navigate({ to: "/report" });
                }}
              >
                <span className="min-w-0 truncate">
                  {new Date(attempt.date).toLocaleString("ru-RU")} · «{attempt.scenario.title}» v
                  {attempt.scenario.version}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{attempt.score.total}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
