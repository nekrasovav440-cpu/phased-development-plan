import { useSyncExternalStore } from "react";
import { STORAGE_PREFIX } from "@/appMode";
import { parseScenarioFile, type Scenario } from "./scenarioSchema";

// Загруженный (или сохранённый методологом) сценарий. Встроенный сценарий здесь не хранится.
const STORAGE_KEY = `${STORAGE_PREFIX}praktikum.customScenario`;

let loaded = false;
let custom: Scenario | null = null;
const listeners = new Set<() => void>();

function readStored() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = parseScenarioFile(raw);
    if (parsed.ok) custom = parsed.value;
  } catch {
    // хранилище недоступно — работаем без запоминания
  }
}

export function getCustomScenario(): Scenario | null {
  readStored();
  return custom;
}

/** null сбрасывает на встроенный сценарий. */
export function setCustomScenario(scenario: Scenario | null) {
  loaded = true;
  custom = scenario;
  try {
    if (scenario) localStorage.setItem(STORAGE_KEY, JSON.stringify(scenario));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // хранилище недоступно — сценарий действует до закрытия страницы
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCustomScenario(): Scenario | null {
  return useSyncExternalStore(subscribe, getCustomScenario, () => null);
}
