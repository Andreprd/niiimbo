// Valida e envia o banco completo de questões para o bucket privado.
// Uso: npm run questions:upload -- <nome-do-bucket>
//   (o nome está na saída "questions_bucket" do Terraform)
//
// Requer a AWS CLI configurada com permissão de escrita no bucket.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { THEME_COUNT, validateBank, type Question } from "../services/api/src/lib/bank.ts";

const bucket = process.argv[2] ?? process.env.QUESTIONS_BUCKET;
const dir = "data/private";

if (!bucket) {
  console.error("Informe o bucket: npm run questions:upload -- <bucket>");
  process.exit(1);
}
if (!existsSync(dir)) {
  console.error(`Pasta ${dir} não encontrada. Coloque nela os arquivos <cert>.json do banco completo.`);
  process.exit(1);
}

const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const bank = files.flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Question[]);
const errors = validateBank(bank, THEME_COUNT);
if (errors.length) {
  console.error(`Banco inválido, nada foi enviado:\n${errors.join("\n")}`);
  process.exit(1);
}

execFileSync(
  "aws",
  ["s3", "sync", dir, `s3://${bucket}/questions/`, "--delete", "--exclude", "*", "--include", "*.json", "--content-type", "application/json"],
  { stdio: "inherit" },
);
console.log(`✓ ${bank.length} questões enviadas para s3://${bucket}/questions/`);
