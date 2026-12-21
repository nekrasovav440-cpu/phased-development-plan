import type { ScoreBreakdown } from "@/features/files/reportSchema";

/** Разбивка итогового балла — показывает ровно то, что вернула функция расчёта. */
export function ScoreBreakdownTable({ score }: { score: ScoreBreakdown }) {
  return (
    <table className="mt-3 w-full text-left text-sm">
      <thead className="text-muted-foreground">
        <tr className="border-b">
          <th className="py-2 pr-3 font-medium">Часть</th>
          <th className="py-2 pr-3 font-medium">Значение</th>
          <th className="py-2 pr-3 font-medium">Вес</th>
          <th className="py-2 font-medium">Вклад</th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        <tr className="border-b">
          <td className="py-2 pr-3">Средний уровень группы</td>
          <td className="py-2 pr-3">{score.groupAverage}</td>
          <td className="py-2 pr-3">{score.weights.groupWeight}%</td>
          <td className="py-2">{score.groupContribution}</td>
        </tr>
        <tr className="border-b">
          <td className="py-2 pr-3">Самый низкий участник: {score.lowest.name}</td>
          <td className="py-2 pr-3">{score.lowest.average}</td>
          <td className="py-2 pr-3">{score.weights.lowestWeight}%</td>
          <td className="py-2">{score.lowestContribution}</td>
        </tr>
        <tr className="font-semibold">
          <td className="py-2 pr-3" colSpan={3}>
            Итоговый балл
          </td>
          <td className="py-2">{score.total}</td>
        </tr>
      </tbody>
    </table>
  );
}
