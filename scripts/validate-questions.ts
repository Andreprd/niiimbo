// Valida o banco de questões.
// Uso: node scripts/validate-questions.ts [pasta ou arquivo ...]
// Sem argumentos, valida data/questions (público) e data/private (se existir).

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { THEME_COUNT, validateBank, type Question } from "../services/api/src/lib/bank.ts";

const targets = process.argv.slice(2);
if (targets.length === 0) {
  targets.push("data/questions");
  if (existsSync("data/private")) targets.push("data/private");
}

let failed = false;
for (const target of targets) {
  const files = statSync(target).isDirectory()
    ? readdirSync(target).filter((f) => f.endsWith(".json")).map((f) => join(target, f))
    : [target];
  const questions: Question[] = files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")) as Question[]);
  const errors = validateBank(questions, THEME_COUNT);
  if (errors.length) {
    failed = true;
    console.error(`✗ ${target}: ${errors.length} problema(s)`);
    for (const e of errors) console.error(`  - ${e}`);
  } else {
    console.log(`✓ ${target}: ${questions.length} questões válidas em ${files.length} arquivo(s)`);
  }
}
process.exit(failed ? 1 : 0);
