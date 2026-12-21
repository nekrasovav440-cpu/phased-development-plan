import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/features/home/HomePage";

const title = "Практикум инструктора — тренажёр для онлайн-инструкторов";
const description =
  "Офлайн-тренажёр навыков будущих онлайн-инструкторов: игра «Внимание группы», отчёты и сценарии в файлах.";

export const Route = createFileRoute("/")({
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
  component: HomePage,
});
