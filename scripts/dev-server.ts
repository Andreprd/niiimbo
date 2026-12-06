// Servidor local de desenvolvimento: serve o frontend e simula a API.
// Uso: npm run dev  ->  http://localhost:5173
//
// Usa data/private/*.json (banco completo, fora do Git) quando existir;
// senão usa data/questions/sample.json. As tentativas ficam em memória.

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { scoreAttempt } from "../services/api/src/lib/attempts.ts";
import { THEME_COUNT, validateBank, type Question } from "../services/api/src/lib/bank.ts";
import { HttpError } from "../services/api/src/lib/http.ts";
import { batch, catalog, exam } from "../services/api/src/lib/routes.ts";

const PORT = Number(process.env.PORT ?? 5173);
const WEB_ROOT = "apps/web";

function loadLocalBank(): { bank: Question[]; source: string } {
  if (existsSync("data/private") && readdirSync("data/private").some((f) => f.endsWith(".json"))) {
    const bank = readdirSync("data/private")
      .filter((f) => f.endsWith(".json"))
      .flatMap((f) => JSON.parse(readFileSync(join("data/private", f), "utf8")) as Question[]);
    return { bank, source: "data/private (banco completo)" };
  }
  return { bank: JSON.parse(readFileSync("data/questions/sample.json", "utf8")), source: "data/questions/sample.json (exemplo)" };
}

const { bank, source } = loadLocalBank();
const problems = validateBank(bank, THEME_COUNT);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const attempts: unknown[] = [];
const best = new Map<string, number>();

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function send(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
}

async function readJson(req: IncomingMessage): Promise<any> {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 64 * 1024) throw new HttpError(413, "Corpo muito grande.");
  }
  try {
    return JSON.parse(body || "{}");
  } catch {
    throw new HttpError(400, "JSON inválido.");
  }
}

async function api(req: IncomingMessage, res: ServerResponse, path: string) {
  const route = `${req.method} ${path}`;
  if (route === "GET /api/catalog") return send(res, 200, catalog(bank));
  if (route === "POST /api/exams") return send(res, 200, exam(bank, await readJson(req)));
  if (route === "POST /api/questions/batch") return send(res, 200, batch(bank, await readJson(req)));
  if (route === "GET /api/attempts") return send(res, 200, { attempts: attempts.slice(-5).reverse() });
  if (route === "POST /api/attempts") {
    const scored = scoreAttempt(await readJson(req), bank);
    attempts.push({ ...scored, date: new Date().toISOString() });
    const newBest = scored.mode === "full" && scored.score > (best.get(scored.cert) ?? 0);
    if (newBest) best.set(scored.cert, scored.score);
    return send(res, 201, { attempt: scored, newBest });
  }
  const ranking = path.match(/^\/api\/ranking\/([a-z]+)$/);
  if (req.method === "GET" && ranking) {
    const score = best.get(ranking[1]);
    return send(res, 200, { ranking: score ? [{ name: "Você (local)", score, at: new Date().toISOString() }] : [] });
  }
  throw new HttpError(404, "Rota não encontrada.");
}

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  try {
    if (path.startsWith("/api/")) return await api(req, res, path);
    const file = normalize(join(WEB_ROOT, path === "/" ? "index.html" : path));
    if (!file.startsWith(normalize(WEB_ROOT)) || !existsSync(file)) {
      res.writeHead(404).end("Não encontrado");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  } catch (err) {
    if (err instanceof HttpError) return send(res, err.statusCode, { error: err.message });
    console.error(err);
    send(res, 500, { error: "Erro interno." });
  }
}).listen(PORT, () => {
  console.log(`Niiimbo em http://localhost:${PORT}`);
  console.log(`Questões: ${bank.length} de ${source}`);
});
