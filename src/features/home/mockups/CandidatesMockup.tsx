import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { candidatesMockup } from "./mockupData";

/** Статичный макет игры «Трудные кандидаты». */
export function CandidatesMockup() {
  const mockup = candidatesMockup;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm font-medium text-accent-foreground">Макет · игра в разработке</p>
      <h1 className="mt-1 text-3xl font-semibold">Трудные кандидаты</h1>

      <section className="mt-6 rounded-xl border bg-card p-5 shadow-xs">
        <h2 className="text-lg font-semibold">Сообщение кандидата</h2>
        <p className="mt-3 rounded-lg bg-muted px-4 py-3">
          <span className="font-semibold">{mockup.candidate}:</span> {mockup.message}
        </p>

        <h2 className="mt-6 text-lg font-semibold">Варианты реакции инструктора</h2>
        <ul className="mt-3 grid gap-2">
          {mockup.options.map((option, index) => (
            <li
              key={option}
              className={cn(
                "rounded-lg border px-4 py-3 text-sm",
                index === mockup.chosenIndex && "border-primary bg-accent text-accent-foreground",
              )}
            >
              {option}
              {index === mockup.chosenIndex && (
                <span className="ml-2 text-xs font-semibold">— выбрано в примере</span>
              )}
            </li>
          ))}
        </ul>

        <h2 className="mt-6 text-lg font-semibold">Продолжение диалога</h2>
        <ul className="mt-3 grid gap-2">
          {mockup.continuation.map((line) => (
            <li key={line.text} className="rounded-lg bg-muted px-4 py-3 text-sm">
              <span className="font-semibold">{line.author}:</span> {line.text}
            </li>
          ))}
        </ul>
      </section>

      <Button className="mt-8" variant="outline" asChild>
        <Link to="/">Вернуться на главную</Link>
      </Button>
    </main>
  );
}
