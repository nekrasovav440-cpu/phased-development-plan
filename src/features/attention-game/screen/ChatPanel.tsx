import type { ChatMessage } from "../round/engine";
import { formatClock } from "./formatClock";

/** Лента чата встречи: сообщения участников с именем и временем. */
export function ChatPanel({ messages }: { messages: readonly ChatMessage[] }) {
  if (messages.length === 0) {
    return <p className="p-4 text-sm text-muted-foreground">Пока никто не писал.</p>;
  }
  return (
    <ul className="flex min-h-0 flex-1 flex-col-reverse gap-3 overflow-y-auto p-4">
      {[...messages].reverse().map((message, index) => (
        <li key={index} className="text-sm">
          <p>
            <span className="font-semibold">{message.author}</span>{" "}
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatClock(message.atSec)}
            </span>
          </p>
          <p className="mt-1 rounded-lg rounded-tl-none bg-muted px-3 py-2">{message.text}</p>
        </li>
      ))}
    </ul>
  );
}
