// Utilitários HTTP compartilhados pelas Lambdas.

import { timingSafeEqual } from "node:crypto";

export interface HttpResult {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export class HttpError extends Error {
  readonly statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

const MAX_BODY_BYTES = 64 * 1024;

export function json(statusCode: number, data: unknown, cacheSeconds = 0): HttpResult {
  return {
    statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : "no-store",
    },
    body: JSON.stringify(data),
  };
}

export function parseBody<T>(body: string | undefined, isBase64Encoded = false): T {
  if (!body) throw new HttpError(400, "Corpo da requisição ausente.");
  const text = isBase64Encoded ? Buffer.from(body, "base64").toString("utf8") : body;
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) throw new HttpError(413, "Corpo da requisição muito grande.");
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError(400, "JSON inválido.");
  }
}

/**
 * Garante que a requisição passou pelo CloudFront.
 * O CloudFront envia um cabeçalho secreto para a origem; quem chamar o
 * endpoint do API Gateway diretamente (pulando o WAF) recebe 403.
 */
export function assertFromCloudFront(headers: Record<string, string | undefined>, expected: string | undefined): void {
  if (!expected) return; // desativado em desenvolvimento local
  const received = headers["x-origin-verify"] ?? "";
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(403, "Acesso negado.");
}

export function handleError(err: unknown): HttpResult {
  if (err instanceof HttpError) return json(err.statusCode, { error: err.message });
  console.error(JSON.stringify({ level: "error", message: err instanceof Error ? err.message : String(err) }));
  return json(500, { error: "Erro interno." });
}
