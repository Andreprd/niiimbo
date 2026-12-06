// Regras das rotas públicas de questões, sem dependência da AWS.
// Usadas pela Lambda e pelo servidor local de desenvolvimento.

import { isLevel, type Level, type Question } from "./bank.ts";
import { HttpError } from "./http.ts";
import { buildCatalog, findByIds, MAX_EXAM_SIZE, pickQuestions, type Seen } from "./select.ts";

export interface ExamRequest {
  /** certificação escolhida seguida das certificações usadas para completar */
  levels: string[];
  n: number;
  /** quantas vezes o usuário já viu cada questão (rodízio) */
  seen?: Seen;
}

export function catalog(bank: Question[]) {
  return buildCatalog(bank);
}

export function exam(bank: Question[], body: ExamRequest): { questions: Question[] } {
  const levels = Array.isArray(body?.levels) ? body.levels.filter(isLevel) : [];
  if (levels.length === 0 || levels.length > 4) throw new HttpError(400, "Informe de 1 a 4 certificações.");
  const n = Number(body.n);
  if (!Number.isInteger(n) || n < 1 || n > MAX_EXAM_SIZE) throw new HttpError(400, `n deve estar entre 1 e ${MAX_EXAM_SIZE}.`);
  const seen: Seen = {};
  if (body.seen && typeof body.seen === "object") {
    for (const [id, count] of Object.entries(body.seen).slice(0, 2000)) {
      if (typeof id === "string" && Number.isFinite(count)) seen[id] = Number(count);
    }
  }
  return { questions: pickQuestions(bank, levels as Level[], n, seen) };
}

export function batch(bank: Question[], body: { ids?: unknown }): { questions: Question[] } {
  const ids = Array.isArray(body?.ids) ? body.ids.filter((x): x is string => typeof x === "string") : [];
  if (ids.length === 0 || ids.length > MAX_EXAM_SIZE) throw new HttpError(400, "Informe de 1 a 100 ids.");
  return { questions: findByIds(bank, ids) };
}
