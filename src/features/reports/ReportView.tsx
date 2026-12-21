import { useState, type ReactNode } from "react";
import { LevelBar } from "@/features/attention-game/screen/LevelBar";
import { formatClock } from "@/features/attention-game/screen/formatClock";
import type { Report } from "@/features/files/reportSchema";
import { shortChecksum } from "@/features/files/scenarioChecksum";
import { GroupChart } from "./GroupChart";
import { ScoreBreakdownTable } from "./ScoreBreakdownTable";

/** Отчёт о раунде. Одинаков для только что сыгранного раунда и для открытого файла. */
export function ReportView({ report, actions }: { report: Report; actions?: ReactNode }) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const { score } = report;

  return (
    <div className="grid gap-6">
      <header className="grid gap-4 rounded-xl border bg-card p-5 shadow-xs sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            Сценарий «{report.scenario.title}», версия правил v{report.scenario.version}
            {report.rules.checksum &&
              ` · контрольная сумма ${shortChecksum(report.rules.checksum)}`}
          </p>
          <h1 className="mt-1 text-2xl font-semibold">{report.scenario.topic}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {new Date(report.date).toLocaleString("ru-RU")} · длительность раунда{" "}
            {formatClock(report.playedSec)}
          </p>
        </div>
        <button
          type="button"
          aria-expanded={showBreakdown}
          onClick={() => setShowBreakdown((shown) => !shown)}
          className="cursor-pointer rounded-xl bg-primary px-6 py-3 text-center text-primary-foreground hover:bg-primary/90"
        >
          <span className="block text-xs opacity-80">Итоговый балл</span>
          <span className="block text-4xl font-semibold tabular-nums">{score.total}</span>
          <span className="block text-xs underline underline-offset-2">
            {showBreakdown ? "Скрыть разбивку" : "Показать разбивку"}
          </span>
        </button>
      </header>

      {showBreakdown && (
        <section className="rounded-xl border bg-card p-5 shadow-xs">
          <h2 className="text-lg font-semibold">Разбивка балла</h2>
          <ScoreBreakdownTable score={score} />
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 shadow-xs">
          <h2 className="text-lg font-semibold">Средние по участникам</h2>
          <ul className="mt-3 grid gap-3">
            {score.participantAverages.map((participant) => (
              <li key={participant.participantId}>
                <div className="flex justify-between text-sm">
                  <span>{participant.name}</span>
                  <span className="font-semibold tabular-nums">{participant.average}</span>
                </div>
                <LevelBar level={participant.average} className="mt-1" />
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border bg-card p-5 shadow-xs">
          <h2 className="text-lg font-semibold">Средняя шкала группы по времени</h2>
          <GroupChart series={report.groupSeries} />
        </section>
      </div>

      <section className="rounded-xl border bg-card p-5 shadow-xs">
        <h2 className="text-lg font-semibold">Журнал событий</h2>
        {report.journal.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            За раунд не было ни одного действия — сплошной монолог.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2 pr-3 font-medium">Время</th>
                  <th className="py-2 pr-3 font-medium">Адресат</th>
                  <th className="py-2 pr-3 font-medium">Действие</th>
                  <th className="py-2 font-medium">Реакция</th>
                </tr>
              </thead>
              <tbody>
                {report.journal.map((entry, index) => (
                  <tr key={index} className="border-b align-top last:border-0">
                    <td className="py-2 pr-3 tabular-nums">{formatClock(entry.atSec)}</td>
                    <td className="py-2 pr-3">{entry.target}</td>
                    <td className="py-2 pr-3">{entry.action}</td>
                    <td className="py-2">{entry.reaction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
