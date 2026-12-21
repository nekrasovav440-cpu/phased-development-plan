import { z } from "zod";
import { ru } from "zod/locales";

export const SCENARIO_FORMAT_VERSION = 1;

export const INDIVIDUAL_ACTIONS = ["askExperience", "applyRule"] as const;
export const USE_ANSWER_ACTIONS = ["clarify", "linkToTopic", "passToOther"] as const;
export const GROUP_ACTIONS = ["collectInChat", "miniCase", "compareAnswers"] as const;

export type IndividualAction = (typeof INDIVIDUAL_ACTIONS)[number];
export type UseAnswerAction = (typeof USE_ANSWER_ACTIONS)[number];
export type GroupAction = (typeof GROUP_ACTIONS)[number];

const text = z.string().trim().min(1);
const seconds = z.number().int().min(0).max(3600);
const points = z.number().min(0).max(100);

const participantSchema = z.object({
  id: text,
  name: text,
  startLevel: z.number().int().min(0).max(100),
  initiative: z.boolean(),
  prefersChat: z.boolean(),
  answerDelaySec: seconds,
  replies: z.object({ askExperience: text, applyRule: text, chat: text }),
});

export const rulesSchema = z.object({
  monologueDropEverySec: z.number().int().min(1).max(3600),
  monologueDropAmount: points,
  answerBonus: points,
  answerBonusOthers: points,
  repeatWindowSec: seconds,
  repeatAnswerBonus: points,
  useAnswerBonus: points,
  groupActionBonus: points,
  groupActionPauseSec: seconds,
  groupActionCooldownSec: seconds,
});

export const scoringSchema = z
  .object({ groupWeight: points, lowestWeight: points })
  .refine((s) => Math.abs(s.groupWeight + s.lowestWeight - 100) < 1e-9, {
    message: "Веса итогового балла в сумме должны давать 100%",
  });

const reactionSchema = z.discriminatedUnion("when", [
  z.object({
    when: z.literal("repeatAnswer"),
    participantIds: z.array(text).min(1),
    text,
  }),
  z.object({
    when: z.literal("silence"),
    afterSec: z.number().int().min(1).max(3600),
    participantIds: z.array(text).min(1),
    text,
  }),
]);

export const scenarioSchema = z
  .object({
    formatVersion: z.literal(SCENARIO_FORMAT_VERSION),
    kind: z.literal("scenario"),
    id: text,
    version: z.number().int().min(1),
    title: text,
    topic: text,
    durationSec: z.number().int().min(10).max(3600),
    participants: z.array(participantSchema).min(2).max(12),
    actions: z.object({
      individual: z.array(z.enum(INDIVIDUAL_ACTIONS)).min(1),
      useAnswer: z.array(z.enum(USE_ANSWER_ACTIONS)),
      group: z.array(z.enum(GROUP_ACTIONS)),
    }),
    rules: rulesSchema,
    scoring: scoringSchema,
    timedEvents: z.array(z.object({ atSec: seconds, participantId: text, text })),
    reactions: z.array(reactionSchema),
  })
  .superRefine((s, ctx) => {
    const ids = new Set<string>();
    s.participants.forEach((p, i) => {
      if (ids.has(p.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["participants", i, "id"],
          message: `Повторяющийся id участника: ${p.id}`,
        });
      }
      ids.add(p.id);
    });
    s.timedEvents.forEach((e, i) => {
      if (!ids.has(e.participantId)) {
        ctx.addIssue({
          code: "custom",
          path: ["timedEvents", i, "participantId"],
          message: "Событие ссылается на несуществующего участника",
        });
      }
      if (e.atSec > s.durationSec) {
        ctx.addIssue({
          code: "custom",
          path: ["timedEvents", i, "atSec"],
          message: "Событие назначено позже конца раунда",
        });
      }
    });
    s.reactions.forEach((r, i) => {
      if (r.participantIds.some((id) => !ids.has(id))) {
        ctx.addIssue({
          code: "custom",
          path: ["reactions", i, "participantIds"],
          message: "Правило ссылается на несуществующего участника",
        });
      }
    });
  });

export type Scenario = z.infer<typeof scenarioSchema>;
export type Participant = Scenario["participants"][number];
export type Rules = Scenario["rules"];
export type Scoring = Scenario["scoring"];
export type Reaction = Scenario["reactions"][number];

export type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

/** Общая проверка файла: JSON → версия формата → схема. Ошибки — на русском. */
export function parseVersionedFile<T>(
  raw: string,
  schema: z.ZodType<T>,
  formatVersion: number,
): ParseResult<T> {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, errors: ["Файл повреждён: это не корректный JSON."] };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { ok: false, errors: ["Файл повреждён: ожидался объект с данными."] };
  }
  const version = (data as Record<string, unknown>)["formatVersion"];
  if (version !== formatVersion) {
    return {
      ok: false,
      errors: [
        `Неподдерживаемая версия формата файла: ${String(version)}. Ожидается версия ${formatVersion}.`,
      ],
    };
  }
  const result = schema.safeParse(data, { error: ru().localeError });
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) =>
        issue.path.length > 0 ? `${issue.path.join(".")}: ${issue.message}` : issue.message,
      ),
    };
  }
  return { ok: true, value: result.data };
}

export function validateScenario(data: unknown): ParseResult<Scenario> {
  return parseVersionedFile(JSON.stringify(data), scenarioSchema, SCENARIO_FORMAT_VERSION);
}

export function parseScenarioFile(raw: string): ParseResult<Scenario> {
  return parseVersionedFile(raw, scenarioSchema, SCENARIO_FORMAT_VERSION);
}
