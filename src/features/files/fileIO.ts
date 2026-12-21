import type { Report } from "./reportSchema";
import type { Scenario } from "./scenarioSchema";

function downloadJson(fileName: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function exportScenarioFile(scenario: Scenario) {
  downloadJson(`scenario-${scenario.id}-v${scenario.version}.json`, scenario);
}

export function exportReportFile(report: Report) {
  const stamp = report.date.slice(0, 19).replace(/[:T]/g, "-");
  downloadJson(`report-${report.scenario.id}-${stamp}.json`, report);
}
