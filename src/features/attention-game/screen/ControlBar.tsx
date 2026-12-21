import { MessageSquare, PhoneOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GroupAction } from "@/features/files/scenarioSchema";
import { GROUP_LABELS } from "../scenario/labels";

/** Нижняя панель встречи: групповые действия, чат (на узких экранах) и «Завершить». */
export function ControlBar({
  groupActions,
  cooldownLeftSec,
  busy,
  done,
  chatCount,
  onGroup,
  onOpenChat,
  onStop,
}: {
  groupActions: readonly GroupAction[];
  cooldownLeftSec: number;
  busy: boolean;
  done: boolean;
  chatCount: number;
  onGroup: (kind: GroupAction) => void;
  onOpenChat: () => void;
  onStop: () => void;
}) {
  return (
    <footer className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t bg-card px-3 py-2.5 lg:grid-cols-[1fr_auto_1fr]">
      <div className="col-span-2 flex flex-wrap justify-center gap-2 lg:order-2 lg:col-span-1">
        {groupActions.map((kind) => (
          <Button
            key={kind}
            size="sm"
            variant="secondary"
            className="h-auto min-h-9 py-1.5 whitespace-normal"
            disabled={busy || cooldownLeftSec > 0}
            onClick={() => onGroup(kind)}
          >
            {GROUP_LABELS[kind]}
            {cooldownLeftSec > 0 && <span className="tabular-nums">· {cooldownLeftSec} с</span>}
          </Button>
        ))}
      </div>
      <div className="lg:order-1">
        <Button size="sm" variant="ghost" className="lg:hidden" onClick={onOpenChat}>
          <MessageSquare aria-hidden />
          Чат
          {chatCount > 0 && <span className="tabular-nums">({chatCount})</span>}
        </Button>
      </div>
      <div className="justify-self-end lg:order-3">
        <Button size="sm" variant="destructive" onClick={onStop} disabled={done}>
          <PhoneOff aria-hidden />
          Завершить
        </Button>
      </div>
    </footer>
  );
}
