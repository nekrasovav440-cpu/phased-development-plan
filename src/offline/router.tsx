import {
  Link,
  Outlet,
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from "@tanstack/react-router";
import { GamePage } from "@/features/attention-game/screen/GamePage";
import { HomePage } from "@/features/home/HomePage";
import { CandidatesMockup } from "@/features/home/mockups/CandidatesMockup";
import { PresentationMockup } from "@/features/home/mockups/PresentationMockup";
import { ReportPage } from "@/features/reports/ReportPage";

// Маршруты автономных файлов: те же экраны, что и в src/routes, но на hash-истории,
// чтобы HTML открывался двойным кликом (file://) без сервера.
const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: () => (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Страница не найдена</h1>
      <Link to="/" className="mt-4 inline-block text-primary underline">
        На главную
      </Link>
    </main>
  ),
});

const page = (path: string, component: () => React.JSX.Element) =>
  createRoute({ getParentRoute: () => rootRoute, path, component });

// Редактор подключается только в версии методолога. В сборке инструктора условие
// становится константой false, и сборщик удаляет ветку вместе с кодом редактора.
const adminRoutes =
  import.meta.env.MODE === "instructor"
    ? []
    : [
        createRoute({
          getParentRoute: () => rootRoute,
          path: "/admin",
          component: lazyRouteComponent(() => import("@/features/editor/AdminPage"), "AdminPage"),
        }),
      ];

export const offlineRouter = createRouter({
  routeTree: rootRoute.addChildren([
    page("/", HomePage),
    page("/game", GamePage),
    page("/report", ReportPage),
    page("/mockup/presentation", PresentationMockup),
    page("/mockup/candidates", CandidatesMockup),
    ...adminRoutes,
  ]),
  history: createHashHistory(),
});
