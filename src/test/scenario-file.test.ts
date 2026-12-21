import { describe, expect, it } from "vitest";
import { builtinScenario } from "@/features/attention-game/scenario/builtin";
import { parseScenarioFile } from "@/features/files/scenarioSchema";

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
