// Seleção das questões de um simulado e montagem do catálogo.
// Roda no servidor para que o navegador nunca receba o banco inteiro.

import type { Level, Question } from "./bank.ts";

export type Seen = Record<string, number>;

export interface Catalog {
  levels: Record<string, { count: number; themes: Record<string, number> }>;
}

export const MAX_EXAM_SIZE = 100;

function shuffle<T>(items: T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Sorteia `n` questões percorrendo os níveis na ordem informada
 * (a certificação escolhida primeiro, depois as de complemento).
 * Dentro de cada nível, as questões vistas menos vezes vêm primeiro.
 */
export function pickQuestions(
  bank: Question[],
  levels: Level[],
  n: number,
  seen: Seen = {},
  random: () => number = Math.random,
): Question[] {
  const size = Math.max(1, Math.min(Math.floor(n), MAX_EXAM_SIZE));
  const picked: Question[] = [];
  const used = new Set<string>();
  for (const level of levels) {
    if (picked.length >= size) break;
    const pool = shuffle(bank.filter((q) => q.lv === level && !used.has(q.id)), random)
      .sort((a, b) => (seen[a.id] ?? 0) - (seen[b.id] ?? 0));
    for (const q of pool.slice(0, size - picked.length)) {
      picked.push(q);
      used.add(q.id);
    }
  }
  return shuffle(picked, random);
}

export function buildCatalog(bank: Question[]): Catalog {
  const levels: Catalog["levels"] = {};
  for (const q of bank) {
    const entry = (levels[q.lv] ??= { count: 0, themes: {} });
    entry.count++;
    entry.themes[q.t] = (entry.themes[q.t] ?? 0) + 1;
  }
  return { levels };
}

export function findByIds(bank: Question[], ids: string[]): Question[] {
  const wanted = new Set(ids.slice(0, MAX_EXAM_SIZE));
  return bank.filter((q) => wanted.has(q.id));
}
