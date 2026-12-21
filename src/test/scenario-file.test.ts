import { describe, expect, it } from "vitest";
import { STORAGE_PREFIX } from "@/appMode";
import { builtinScenario } from "@/features/attention-game/scenario/builtin";
import { simulateRound } from "@/features/attention-game/round/engine";
import { fnv1a64, scenarioChecksum, shortChecksum } from "@/features/files/scenarioChecksum";
import { parseScenarioFile } from "@/features/files/scenarioSchema";
import { setCustomScenario } from "@/features/files/scenarioStore";
import { buildReport } from "@/features/reports/buildReport";
import { addAttempt } from "@/features/reports/reportStore";

describe("проверка файла сценария", () => {
  it("принимает корректный файл", () => {
    const result = parseScenarioFile(JSON.stringify(builtinScenario));
    expect(result).toEqual({ ok: true, value: builtinScenario });
  });

  it("отклоняет повреждённый файл", () => {
    const broken = parseScenarioFile(JSON.stringify(builtinScenario).slice(0, 200));
    expect(broken.ok).toBe(false);
    if (!broken.ok) expect(broken.errors[0]).toContain("повреждён");

    const noPeople = parseScenarioFile(JSON.stringify({ ...builtinScenario, participants: [] }));
    expect(noPeople.ok).toBe(false);
    if (!noPeople.ok) expect(noPeople.errors[0]).toContain("participants");
  });

  it("отклоняет неверную версию формата", () => {
    const result = parseScenarioFile(JSON.stringify({ ...builtinScenario, formatVersion: 2 }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]).toContain("версия формата");
  });

  it("отклоняет веса, которые не дают в сумме 100%", () => {
    const result = parseScenarioFile(
      JSON.stringify({ ...builtinScenario, scoring: { groupWeight: 70, lowestWeight: 40 } }),
    );
    expect(result.ok).toBe(false);
  });
});

describe("контрольная сумма сценария", () => {
  it("считает FNV-1a (64 бита) по известным значениям", () => {
    expect(fnv1a64("")).toBe("cbf29ce484222325");
    expect(fnv1a64("a")).toBe("af63dc4c8601ec8c");
  });

  it("зависит от содержимого, но не от порядка полей", () => {
    const sum = scenarioChecksum(builtinScenario);
    const reordered = Object.fromEntries(Object.entries(builtinScenario).reverse());
    expect(scenarioChecksum(reordered as typeof builtinScenario)).toBe(sum);
    expect(scenarioChecksum({ ...builtinScenario, version: builtinScenario.version + 1 })).not.toBe(
      sum,
    );
    expect(shortChecksum(sum)).toBe(sum.slice(0, 8));
    expect(shortChecksum(sum)).toHaveLength(8);
  });

  it("попадает в снимок правил отчёта", () => {
    const state = simulateRound(builtinScenario, [], 10);
    const report = buildReport(builtinScenario, state, new Date(0));
    expect(report.rules.checksum).toBe(scenarioChecksum(builtinScenario));
  });
});

describe("ключи localStorage", () => {
  it("начинаются с префикса режима сборки", () => {
    expect(STORAGE_PREFIX).toBe("methodologist_"); // тесты идут не в режиме instructor
    localStorage.clear();
    setCustomScenario(builtinScenario);
    addAttempt(buildReport(builtinScenario, simulateRound(builtinScenario, [], 10), new Date(0)));
    const keys = Object.keys(localStorage);
    expect(keys).toHaveLength(2);
    expect(keys.every((key) => key.startsWith(STORAGE_PREFIX))).toBe(true);
    setCustomScenario(null);
  });
});
