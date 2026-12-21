import type { ReactNode } from "react";

export function SkillCard({
  title,
  description,
  inDevelopment = false,
  action,
}: {
  title: string;
  description: string;
  inDevelopment?: boolean;
  action: ReactNode;
}) {
  return (
    <article className="flex flex-col rounded-2xl border bg-card p-6 shadow-sm">
      <div className="flex min-h-6 items-start justify-between gap-2">
        <h2 className="text-2xl font-semibold">«{title}»</h2>
        {inDevelopment && (
          <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
            В разработке
          </span>
        )}
      </div>
      <p className="mt-3 flex-1 text-muted-foreground">{description}</p>
      <div className="mt-6">{action}</div>
    </article>
  );
}
