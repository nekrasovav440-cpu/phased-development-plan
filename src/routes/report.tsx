import { createFileRoute } from "@tanstack/react-router";
import { ReportPage } from "@/features/reports/ReportPage";

const title = "Отчёт о тренировке | Практикум инструктора";
const description =
  "Итоговый балл с разбивкой, средние по участникам, график внимания группы и журнал событий.";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReportPage,
});
