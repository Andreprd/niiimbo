// Tipos e validação do banco de questões.
// O banco completo fica em um bucket S3 privado (um arquivo JSON por certificação);
// o repositório público tem apenas data/questions/sample.json.

export const LEVELS = [
  "clf", "aif", "saa", "dva", "dea", "cop", "mla",
  "sap", "dop", "aip", "scs", "ans", "aib",
] as const;

export type Level = (typeof LEVELS)[number];

export interface Question {
  /** Identificador único e estável (usado no histórico e no rodízio). */
  id: string;
  /** Certificação a que a questão pertence. */
  lv: Level;
  /** Índice do tema (mesma ordem da lista THEMES do frontend). */
  t: number;
  /** "s" = uma resposta, "m" = múltipla resposta (duas corretas). */
  k: "s" | "m";
  /** Enunciado. Parágrafos separados por linha em branco. */
  s: string;
  /** Alternativas: 4 para "s", 5 para "m". */
  o: string[];
  /** Índices das alternativas corretas. */
  c: number[];
  /** Por que a(s) alternativa(s) correta(s) está(ão) certa(s). */
  e: string;
  /** Por que cada alternativa está errada; "" nas corretas. */
  w: string[];
}

export function isLevel(value: unknown): value is Level {
  return typeof value === "string" && (LEVELS as readonly string[]).includes(value);
}

/** Retorna a lista de problemas encontrados em uma questão (vazia = válida). */
export function validateQuestion(q: Question, themeCount: number): string[] {
  const errors: string[] = [];
  const where = `questão ${q?.id ?? "(sem id)"}`;
  if (!q || typeof q !== "object") return [`${where}: não é um objeto`];
  if (typeof q.id !== "string" || !q.id) errors.push(`${where}: id ausente`);
  if (!isLevel(q.lv)) errors.push(`${where}: lv inválido (${q.lv})`);
  if (!Number.isInteger(q.t) || q.t < 0 || q.t >= themeCount) errors.push(`${where}: tema inválido (${q.t})`);
  if (q.k !== "s" && q.k !== "m") errors.push(`${where}: k deve ser "s" ou "m"`);
  if (typeof q.s !== "string" || q.s.trim().length < 20) errors.push(`${where}: enunciado curto ou ausente`);

  const nOptions = q.k === "m" ? 5 : 4;
  const nCorrect = q.k === "m" ? 2 : 1;
  if (!Array.isArray(q.o) || q.o.length !== nOptions) errors.push(`${where}: precisa de ${nOptions} alternativas`);
  else {
    if (q.o.some((o) => typeof o !== "string" || !o.trim())) errors.push(`${where}: alternativa vazia`);
    if (new Set(q.o).size !== q.o.length) errors.push(`${where}: alternativas repetidas`);
  }
  if (!Array.isArray(q.c) || q.c.length !== nCorrect || new Set(q.c).size !== nCorrect) {
    errors.push(`${where}: precisa de ${nCorrect} resposta(s) correta(s) distintas`);
  } else if (q.c.some((i) => !Number.isInteger(i) || i < 0 || i >= nOptions)) {
    errors.push(`${where}: índice de resposta fora do intervalo`);
  }
  if (typeof q.e !== "string" || q.e.trim().length < 20) errors.push(`${where}: explicação curta ou ausente`);
  if (!Array.isArray(q.w) || q.w.length !== nOptions) {
    errors.push(`${where}: precisa de ${nOptions} justificativas (w)`);
  } else if (Array.isArray(q.c)) {
    q.w.forEach((text, i) => {
      const correct = q.c.includes(i);
      if (correct && text !== "") errors.push(`${where}: justificativa da alternativa correta ${i} deve ser ""`);
      if (!correct && (typeof text !== "string" || !text.trim())) errors.push(`${where}: falta justificativa da alternativa ${i}`);
    });
  }
  return errors;
}

/** Valida um banco inteiro, incluindo ids repetidos entre arquivos. */
export function validateBank(questions: Question[], themeCount: number): string[] {
  const errors = questions.flatMap((q) => validateQuestion(q, themeCount));
  const seen = new Set<string>();
  for (const q of questions) {
    if (seen.has(q.id)) errors.push(`id repetido: ${q.id}`);
    seen.add(q.id);
  }
  return errors;
}

/** Quantidade de temas conhecidos pelo frontend (índices 0..N-1). */
export const THEME_COUNT = 42;
