import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { presentationMockup } from "./mockupData";

/** Статичный макет игры «Самопрезентация в кадре». Камера не запрашивается. */
export function PresentationMockup() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <p className="text-sm font-medium text-accent-foreground">Макет · игра в разработке</p>
      <h1 className="mt-1 text-3xl font-semibold">Самопрезентация в кадре</h1>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="Сетка группы" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {presentationMockup.group.map((name) => (
            <div
              key={name}
              className="flex aspect-video items-end rounded-xl border bg-muted p-3 text-sm font-medium"
            >
              {name}
            </div>
          ))}
        </section>
        <div className="grid content-start gap-4">
          <section className="flex aspect-video flex-col items-center justify-center rounded-xl border-2 border-dashed bg-card p-4 text-center">
            <p className="font-semibold">Зона камеры инструктора</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Заглушка: в макете камера не используется
            </p>
          </section>
          <section className="rounded-xl border bg-card p-4 shadow-xs">
            <h2 className="text-lg font-semibold">Пример отчёта</h2>
            <dl className="mt-2 grid gap-2 text-sm">
              {presentationMockup.report.map((row) => (
                <div key={row.label} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="text-right font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <Button className="mt-8" variant="outline" asChild>
        <Link to="/">Вернуться на главную</Link>
      </Button>
    </main>
  );
}
