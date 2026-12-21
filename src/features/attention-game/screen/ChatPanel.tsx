import type { ChatMessage } from "../round/engine";
import { formatClock } from "./formatClock";

export function ChatPanel({ messages }: { messages: readonly ChatMessage[] }) {
  return (
    <section className="rounded-xl border bg-card p-4 shadow-xs">
      <h2 className="text-lg font-semibold">Чат группы</h2>
      {messages.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Пока никто не писал.</p>
      ) : (
        <ul className="mt-3 flex max-h-72 flex-col-reverse gap-2 overflow-y-auto">
          {[...messages].reverse().map((message, index) => (
            <li key={index} className="rounded-lg bg-muted px-3 py-2 text-sm">
              <span className="font-semibold">{message.author}</span>{" "}
              <span className="text-xs text-muted-foreground">{formatClock(message.atSec)}</span>
              <p>{message.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
