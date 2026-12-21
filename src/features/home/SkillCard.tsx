import type { ReactNode } from "react";

export function SkillCard({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <article className="grid gap-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="min-w-0">
        <h2 className="text-3xl font-semibold">«{title}»</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
      </div>
      <div>{action}</div>
    </article>
  );
}
