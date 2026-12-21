import { MicOff, User, VideoOff } from "lucide-react";

/** Плитка инструктора. Камера и микрофон не запрашиваются: силуэт и значки декоративные. */
export function SelfTile() {
  return (
    <div className="pointer-events-none absolute right-3 bottom-3 aspect-video w-28 overflow-hidden rounded-lg border bg-card shadow-lg sm:w-40">
      <User
        aria-hidden
        className="absolute inset-x-0 -bottom-2 mx-auto h-4/5 w-auto text-muted-foreground/60"
      />
      <span className="absolute bottom-1 left-1 rounded bg-background/75 px-1.5 py-0.5 text-xs font-medium">
        Вы
      </span>
      <span aria-hidden className="absolute right-1 bottom-1 flex gap-1 text-muted-foreground">
        <MicOff className="size-3.5" />
        <VideoOff className="size-3.5" />
      </span>
    </div>
  );
}
