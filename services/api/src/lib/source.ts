// Carrega o banco de questões do S3 privado (produção) ou de uma pasta local (desenvolvimento),
// com cache em memória enquanto o ambiente de execução da Lambda estiver ativo.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { LEVELS, type Question } from "./bank.ts";

const CACHE_MS = 5 * 60 * 1000;
let cache: { at: number; bank: Question[] } | undefined;
let s3: S3Client | undefined;

async function fromS3(bucket: string, prefix: string): Promise<Question[]> {
  s3 ??= new S3Client({});
  const parts = await Promise.all(
    LEVELS.map(async (level) => {
      try {
        const res = await s3!.send(new GetObjectCommand({ Bucket: bucket, Key: `${prefix}${level}.json` }));
        return JSON.parse(await res.Body!.transformToString()) as Question[];
      } catch (err) {
        if ((err as { name?: string }).name === "NoSuchKey") return [];
        throw err;
      }
    }),
  );
  return parts.flat();
}

async function fromDir(dir: string): Promise<Question[]> {
  const parts = await Promise.all(
    LEVELS.map(async (level) => {
      try {
        return JSON.parse(await readFile(join(dir, `${level}.json`), "utf8")) as Question[];
      } catch {
        return [];
      }
    }),
  );
  return parts.flat();
}

export async function loadBank(env: NodeJS.ProcessEnv = process.env): Promise<Question[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.bank;
  const bank = env.QUESTIONS_BUCKET
    ? await fromS3(env.QUESTIONS_BUCKET, env.QUESTIONS_PREFIX ?? "questions/")
    : await fromDir(env.QUESTIONS_DIR ?? "data/private");
  cache = { at: Date.now(), bank };
  return bank;
}

/** Usado nos testes e no servidor local para trocar a fonte. */
export function resetBankCache(): void {
  cache = undefined;
}
