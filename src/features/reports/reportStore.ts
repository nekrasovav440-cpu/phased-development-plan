import { useSyncExternalStore } from "react";
import { STORAGE_PREFIX } from "@/appMode";
import { reportSchema, type Report } from "@/features/files/reportSchema";

// Открытый сейчас отчёт (в памяти) и последние реальные попытки (localStorage).
const STORAGE_KEY = `${STORAGE_PREFIX}praktikum.attempts`;
const MAX_ATTEMPTS = 10;
const EMPTY: Report[] = [];

let current: Report | null = null;
let attempts: Report[] | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readAttempts(): Report[] {
  if (attempts) return attempts;
  attempts = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      attempts = parsed.flatMap((item) => {
        const result = reportSchema.safeParse(item);
        return result.success ? [result.data] : [];
      });
    }
  } catch {
    // пустое, повреждённое или недоступное хранилище — список попыток пуст
  }
  return attempts;
}

export function addAttempt(report: Report) {
  attempts = [report, ...readAttempts()].slice(0, MAX_ATTEMPTS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    // хранилище недоступно — попытка видна до закрытия страницы
  }
  notify();
}

export function setCurrentReport(report: Report | null) {
  current = report;
  notify();
}

export function useCurrentReport(): Report | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}

export function useAttempts(): Report[] {
  return useSyncExternalStore(subscribe, readAttempts, () => EMPTY);
}
