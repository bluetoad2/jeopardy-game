import type { Pack } from "./types";

export type ValidationResult =
  | { ok: true; pack: Pack; warnings: string[] }
  | { ok: false; errors: string[] };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Validates raw parsed JSON against the game-pack shape and returns friendly,
 * pointed error messages (with the offending path) rather than a generic failure.
 */
export function validatePack(raw: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isObject(raw)) {
    return {
      ok: false,
      errors: [
        "The file's top level must be a JSON object like { \"title\": \"...\", \"categories\": [...] }.",
      ],
    };
  }

  if (typeof raw.title !== "string" || raw.title.trim() === "") {
    errors.push('"title" is missing — add a title, e.g. "title": "Fun Trivia Night".');
  }

  if (!Array.isArray(raw.categories)) {
    errors.push('"categories" is missing or is not an array.');
    return { ok: false, errors };
  }

  if (raw.categories.length === 0) {
    errors.push('"categories" is empty — add at least one category.');
  }
  if (raw.categories.length > 8) {
    errors.push(
      `You have ${raw.categories.length} categories. The board supports up to 8 — trim a few so tiles stay readable.`,
    );
  }

  const clueCounts: number[] = [];

  raw.categories.forEach((cat, ci) => {
    const at = `categories[${ci}]`;
    if (!isObject(cat)) {
      errors.push(`${at} must be an object with "name" and "clues".`);
      return;
    }
    if (typeof cat.name !== "string" || cat.name.trim() === "") {
      errors.push(`${at}.name is missing or empty.`);
    }
    if (!Array.isArray(cat.clues)) {
      errors.push(`${at}.clues is missing or is not an array.`);
      return;
    }
    if (cat.clues.length === 0) {
      errors.push(`${at}.clues is empty — each category needs at least one clue.`);
    }
    clueCounts.push(cat.clues.length);

    cat.clues.forEach((clue, qi) => {
      const cAt = `${at}.clues[${qi}]`;
      const label =
        typeof cat.name === "string" ? `"${cat.name}" clue #${qi + 1}` : cAt;
      if (!isObject(clue)) {
        errors.push(`${cAt} must be an object with "value", "question" and "answer".`);
        return;
      }
      if (typeof clue.value !== "number" || !Number.isFinite(clue.value)) {
        errors.push(`${label}: "value" must be a number (e.g. 200), not text.`);
      } else if (clue.value <= 0) {
        errors.push(`${label}: "value" must be greater than 0.`);
      }
      if (typeof clue.question !== "string" || clue.question.trim() === "") {
        errors.push(`${label}: "question" is missing or empty.`);
      }
      if (typeof clue.answer !== "string" || clue.answer.trim() === "") {
        errors.push(`${label}: "answer" is missing or empty.`);
      }
    });
  });

  if (errors.length > 0) return { ok: false, errors };

  const uneven = new Set(clueCounts).size > 1;
  if (uneven) {
    warnings.push(
      `Categories have different clue counts (${clueCounts.join(", ")}). Short columns will show empty gaps.`,
    );
  }
  if (clueCounts.some((c) => c > 6)) {
    warnings.push("Some categories have more than 6 clues — the board may need scrolling.");
  }

  return { ok: true, pack: raw as unknown as Pack, warnings };
}

/** Parses a JSON string and validates it, turning syntax errors into readable hints. */
export function parseAndValidate(text: string): ValidationResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      ok: false,
      errors: [
        `That isn't valid JSON: ${msg}`,
        "Common culprits: a trailing comma after the last item, smart quotes (“ ”) instead of straight quotes, or a missing bracket.",
      ],
    };
  }
  return validatePack(raw);
}
