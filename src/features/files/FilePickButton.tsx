import { useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Кнопка выбора локального файла: читает текст и отдаёт его обработчику. */
export function FilePickButton({
  children,
  onText,
  variant = "outline",
}: {
  children: ReactNode;
  onText: (text: string) => void;
  variant?: "outline" | "default";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          file.text().then(onText, () => onText(""));
        }}
      />
      <Button variant={variant} onClick={() => inputRef.current?.click()}>
        {children}
      </Button>
    </>
  );
}
