// Correção de um simulado no servidor.
// O cliente envia apenas quais alternativas marcou; a nota é recalculada aqui,
// então ninguém consegue inventar uma nota para subir no ranking.

import { isLevel, type Level, type Question } from "./bank.ts";
import { HttpError } from "./http.ts";
import { MAX_EXAM_SIZE } from "./select.ts";

export const PASSING_SCORE: Record<Level, number> = {
  clf: 700, aif: 700, aib: 700,
  saa: 720, dva: 720, dea: 720, cop: 720, mla: 720,
  sap: 750, dop: 750, aip: 750, scs: 750, ans: 750,
};

export interface AttemptItemInput {
  /** id da questão */
  id: string;
  /** permutação usada para embaralhar as alternativas na tela */
  p: number[];
  /** alternativas marcadas, nos índices da tela */
  a: number[];
  /** nível de confiança opcional: c, p ou n */
  f?: string;
}

export interface AttemptInput {
  cert: string;
  mode: "study" | "full";
  elapsed: number;
  items: AttemptItemInput[];
}

export interface ScoredAttempt {
  cert: Level;
  mode: "study" | "full";
  elapsed: number;
  correct: number;
  total: number;
  pct: number;
  score: number;
  passed: boolean;
  items: { id: string; p: number[]; a: number[]; f: string; ok: boolean }[];
}

function isPermutation(p: unknown, size: number): p is number[] {
  if (!Array.isArray(p) || p.length !== size) return false;
  const seen = new Set<number>();
  for (const v of p) {
    if (!Number.isInteger(v) || v < 0 || v >= size || seen.has(v)) return false;
    seen.add(v);
  }
  return true;
}

export function scoreAttempt(input: AttemptInput, bank: Question[]): ScoredAttempt {
  if (!input || typeof input !== "object") throw new HttpError(400, "Tentativa inválida.");
  if (!isLevel(input.cert)) throw new HttpError(400, "Certificação inválida.");
  if (input.mode !== "study" && input.mode !== "full") throw new HttpError(400, "Modo inválido.");
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > MAX_EXAM_SIZE) {
    throw new HttpError(400, "Lista de questões inválida.");
  }
  const byId = new Map(bank.map((q) => [q.id, q]));
  const ids = new Set<string>();
  const items = input.items.map((item) => {
    const q = byId.get(item?.id);
    if (!q || ids.has(q.id)) throw new HttpError(400, "Questão desconhecida ou repetida.");
    ids.add(q.id);
    if (!isPermutation(item.p, q.o.length)) throw new HttpError(400, "Permutação inválida.");
    const answers = Array.isArray(item.a) ? item.a : [];
    if (answers.length > q.c.length || answers.some((i) => !Number.isInteger(i) || i < 0 || i >= q.o.length)) {
      throw new HttpError(400, "Resposta inválida.");
    }
    const original = new Set(answers.map((i) => item.p[i]));
    const ok = original.size === q.c.length && q.c.every((i) => original.has(i));
    const f = ["c", "p", "n"].includes(item.f ?? "") ? (item.f as string) : "";
    return { id: q.id, p: item.p, a: answers, f, ok };
  });

  const correct = items.filter((i) => i.ok).length;
  const total = items.length;
  const score = Math.round(100 + (900 * correct) / total);
  const elapsed = Number.isFinite(input.elapsed) ? Math.max(0, Math.min(Math.round(input.elapsed), 24 * 3600)) : 0;
  return {
    cert: input.cert,
    mode: input.mode,
    elapsed,
    correct,
    total,
    pct: Math.round((100 * correct) / total),
    score,
    passed: score >= PASSING_SCORE[input.cert],
    items,
  };
}
