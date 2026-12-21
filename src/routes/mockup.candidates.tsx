import { createFileRoute } from "@tanstack/react-router";
import { CandidatesMockup } from "@/features/home/mockups/CandidatesMockup";

const title = "Трудные кандидаты — макет | Практикум инструктора";
const description = "Демонстрационный экран будущей игры о сложных ситуациях в эфире и чате.";

export const Route = createFileRoute("/mockup/candidates")({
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
  component: CandidatesMockup,
});
