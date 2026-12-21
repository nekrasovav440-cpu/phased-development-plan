import { createFileRoute } from "@tanstack/react-router";
import { PresentationMockup } from "@/features/home/mockups/PresentationMockup";

const title = "Самопрезентация в кадре — макет | Практикум инструктора";
const description =
  "Демонстрационный экран будущей игры о подаче инструктора перед онлайн-группой.";

export const Route = createFileRoute("/mockup/presentation")({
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
  component: PresentationMockup,
});
