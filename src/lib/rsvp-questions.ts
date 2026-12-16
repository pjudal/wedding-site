export const questionTypes = ["short text", "paragraph", "email", "phone number", "single choice", "checkboxes", "dropdown", "instructions", "image", "QR code"] as const;

// Philippine mobile numbers: 09XX XXX XXXX, +63 9XX XXX XXXX or 63 9XX XXX XXXX. Spaces, dashes, dots and brackets are fine.
export function isPhilippineMobile(value: string) {
  return /^(?:\+63|63|0)9\d{9}$/.test(value.replace(/[\s\-.()]/g, ""));
}

export function isEmailAddress(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[a-z]{2,}$/i.test(value.trim());
}

/** What's wrong with an answer, in words for the guest, or null when it's fine (or empty: "required" is checked separately). */
export function answerProblem(type: Question["type"], value: string) {
  const answer = value.trim();
  if (!answer) return null;
  if (type === "email" && !isEmailAddress(answer)) return "Please enter a valid email address, like name@example.com.";
  if (type === "phone number" && !isPhilippineMobile(answer)) {
    return "Please enter a Philippine mobile number, like 0917 123 4567 or +63 917 123 4567.";
  }
  return null;
}

export type Question = {
  id: string;
  label: string;
  sheetColumn?: string;
  type: typeof questionTypes[number];
  required: boolean;
  startsPage?: boolean;
  content?: string;
  options: string[];
  condition?: { questionId: string; option: string };
};

export type Answers = Record<string, string[]>;

export function visibleQuestions(questions: Question[], answers: Answers) {
  const shown = new Set<string>();
  return questions.filter(({ id, condition }) => {
    if (condition && !(shown.has(condition.questionId) && answers[condition.questionId]?.includes(condition.option))) return false;
    shown.add(id);
    return true;
  });
}

export function isDisplayField(type: Question["type"]) {
  return type === "instructions" || type === "image" || type === "QR code";
}

export function isChoiceField(type: Question["type"]) {
  return type === "single choice" || type === "checkboxes" || type === "dropdown";
}

export function questionPages(questions: Question[], answers: Answers) {
  const visible = new Set(visibleQuestions(questions, answers).map((question) => question.id));
  const pages: Question[][] = [];
  for (const question of questions) {
    if (!pages.length || question.startsPage !== false) pages.push([]);
    if (visible.has(question.id)) pages[pages.length - 1].push(question);
  }
  return pages.filter((page) => page.length > 0);
}

export function isRsvpImageSource(value: string) {
  if (/^\/api\/rsvp\/images\?id=[a-f0-9-]{36}$/.test(value)) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export const normalizeSheetColumn = (value: string) => value.replace(/\s+/g, " ").trim().toLowerCase();

const reservedColumns = new Set([
  "id", "name", "nickname", "party", "side", "role", "room", "relationship", "attending",
  "night before", "dietary", "message", "updated at", "timestamp", "additional rsvp answers",
]);

export function answerColumn(question: Question) {
  return question.sheetColumn?.trim() || question.label.trim();
}

export function validateQuestions(value: unknown, checkColumns = true): value is Question[] {
  if (!Array.isArray(value) || value.length > 20) return false;
  const seen = new Map<string, Question>();
  const columns = new Set(reservedColumns);
  return value.every((question: Question) => {
    if (!question || typeof question.id !== "string" || !/^[a-f0-9-]{36}$/.test(question.id) || seen.has(question.id) ||
      typeof question.label !== "string" || !question.label.trim() || question.label.length > 160 ||
      !questionTypes.includes(question.type) || typeof question.required !== "boolean" ||
      !Array.isArray(question.options) || question.options.length > 15 ||
      !question.options.every((option) => typeof option === "string" && !!option.trim() && option.length <= 80) ||
      new Set(question.options).size !== question.options.length) return false;
    if (question.sheetColumn !== undefined && (typeof question.sheetColumn !== "string" || question.sheetColumn.length > 160)) return false;
    if (checkColumns && !isDisplayField(question.type)) {
      const column = answerColumn(question);
      const normalized = normalizeSheetColumn(column);
      if (columns.has(normalized) || /^[=+\-@]/.test(column)) return false;
      columns.add(normalized);
    }
    if (question.startsPage !== undefined && typeof question.startsPage !== "boolean") return false;
    if (isDisplayField(question.type)) {
      if (question.required || typeof question.content !== "string" || !question.content.trim() || question.content.length > 2000) return false;
      if (question.type === "image" && !isRsvpImageSource(question.content)) return false;
    }
    const isChoice = isChoiceField(question.type);
    if (isChoice ? question.options.length < 2 : question.options.length > 0) return false;
    if (question.condition !== undefined && (!question.condition ||
      !seen.get(question.condition.questionId)?.options.includes(question.condition.option))) return false;
    seen.set(question.id, question);
    return true;
  });
}

export function answerLengthLimit(question: Question) {
  const favoriteMemory = /\bfavou?rite\b[\s\S]*\bmemor(?:y|ies)\b/i;
  return (question.type === "paragraph" || question.type === "short text") &&
    (favoriteMemory.test(question.label) || favoriteMemory.test(answerColumn(question))) ? 1000 : 500;
}

// With enforceRequired off (loading a returning guest's saved answers), an answer that no longer fits its question, for
// example after an option was reworded, is dropped on its own instead of throwing away everything the guest entered.
export function cleanAnswers(questions: Question[], raw: unknown, enforceRequired = true): Answers | null {
  const input = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  const result: Answers = {};
  const shown = new Set<string>();
  for (const question of questions) {
    if (question.condition && !(shown.has(question.condition.questionId) &&
      result[question.condition.questionId]?.includes(question.condition.option))) continue;
    shown.add(question.id);
    if (isDisplayField(question.type)) continue;
    const value = input[question.id] ?? [];
    const lengthLimit = answerLengthLimit(question);
    if (!Array.isArray(value) || value.length > (question.type === "checkboxes" ? question.options.length : 1) ||
      value.some((item) => typeof item !== "string" || item.length > lengthLimit)) {
      if (enforceRequired) return null;
      continue;
    }
    let answers = [...new Set(value.map((item: string) => item.trim()).filter(Boolean))];
    const fits = (answer: string) =>
      (!question.options.length || question.options.includes(answer)) && !answerProblem(question.type, answer);
    if (enforceRequired && !answers.every(fits)) return null;
    answers = answers.filter(fits);
    if (enforceRequired && question.required && !answers.length) return null;
    if (answers.length) result[question.id] = answers;
  }
  return result;
}
