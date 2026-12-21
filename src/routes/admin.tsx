import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/features/editor/AdminPage";

const title = "Админ-панель методолога | Практикум инструктора";
const description =
  "Редактор сценариев игры «Внимание группы»: состав группы, ход занятия, реакции, оценка и выпуск.";

export const Route = createFileRoute("/admin")({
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
  component: AdminPage,
});
