import { z } from "zod";
import { parseVersionedFile, rulesSchema, scoringSchema, type ParseResult } from "./scenarioSchema";

export const REPORT_FORMAT_VERSION = 1;

const participantAverageSchema = z.object({
  participantId: z.string(),
  name: z.string(),
  average: z.number(),
});

export const scoreBreakdownSchema = z.object({
  total: z.number().min(0).max(100),
  groupAverage: z.number(),
  lowest: participantAverageSchema,
  weights: scoringSchema,
  groupContribution: z.number(),
  lowestContribution: z.number(),
  participantAverages: z.array(participantAverageSchema).min(1),
});

const journalEntrySchema = z.object({
  atSec: z.number(),
  target: z.string(),
  action: z.string(),
  reaction: z.string(),
});

export const reportSchema = z.object({
  formatVersion: z.literal(REPORT_FORMAT_VERSION),
  kind: z.literal("report"),
  date: z.string().min(1),
  scenario: z.object({
    id: z.string(),
    title: z.string(),
    topic: z.string(),
    version: z.number(),
  }),
  playedSec: z.number().min(0),
  rules: z.object({
    rules: rulesSchema,
    scoring: scoringSchema,
    // Контрольная сумма сценария; в отчётах, сохранённых до её появления, поля нет.
    checksum: z.string().optional(),
  }),
  groupSeries: z.array(z.number()),
  journal: z.array(journalEntrySchema),
  score: scoreBreakdownSchema,
});

export type ScoreBreakdown = z.infer<typeof scoreBreakdownSchema>;
export type JournalEntry = z.infer<typeof journalEntrySchema>;
export type Report = z.infer<typeof reportSchema>;

export function parseReportFile(raw: string): ParseResult<Report> {
  return parseVersionedFile(raw, reportSchema, REPORT_FORMAT_VERSION);
}
