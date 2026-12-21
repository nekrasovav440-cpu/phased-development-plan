import type { Scenario } from "./scenarioSchema";

const OFFSET = BigInt("0xcbf29ce484222325");
const PRIME = BigInt("0x100000001b3");
const MASK = BigInt("0xffffffffffffffff");

/** FNV-1a (64 бита) по байтам UTF-8: 16 шестнадцатеричных символов. */
export function fnv1a64(text: string): string {
  let hash = OFFSET;
  for (const byte of new TextEncoder().encode(text)) {
    hash = ((hash ^ BigInt(byte)) * PRIME) & MASK;
  }
  return hash.toString(16).padStart(16, "0");
}

/** JSON с ключами по алфавиту: порядок полей в файле не влияет на сумму. */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/** Контрольная сумма всего содержимого сценария. */
export function scenarioChecksum(scenario: Scenario): string {
  return fnv1a64(canonicalJson(scenario));
}

/** Короткий вид суммы для экрана: первые 8 символов. */
export function shortChecksum(checksum: string): string {
  return checksum.slice(0, 8);
}
