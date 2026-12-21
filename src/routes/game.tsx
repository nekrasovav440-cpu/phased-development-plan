import { createFileRoute } from "@tanstack/react-router";
import { GamePage } from "@/features/attention-game/screen/GamePage";

const title = "Внимание группы — тренировка | Практикум инструктора";
const description =
  "Игра «Внимание группы»: выберите сценарий и проведите занятие с виртуальными участниками.";

export const Route = createFileRoute("/game")({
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
  component: GamePage,
});
