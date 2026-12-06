// Lambda pública de questões.
//   GET  /api/catalog          -> quantidade de questões por prova e por tema
//   POST /api/exams            -> sorteia as questões de um simulado
//   POST /api/questions/batch  -> busca questões pelo id (revisão de simulados)
// Permissões: somente s3:GetObject no bucket privado de questões.

import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { assertFromCloudFront, handleError, HttpError, json, parseBody, type HttpResult } from "../lib/http.ts";
import { batch, catalog, exam, type ExamRequest } from "../lib/routes.ts";
import { loadBank } from "../lib/source.ts";

export async function handler(event: APIGatewayProxyEventV2): Promise<HttpResult> {
  try {
    assertFromCloudFront(event.headers, process.env.ORIGIN_SECRET);
    const bank = await loadBank();
    switch (event.routeKey) {
      case "GET /api/catalog":
        return json(200, catalog(bank), 300);
      case "POST /api/exams":
        return json(200, exam(bank, parseBody<ExamRequest>(event.body, event.isBase64Encoded)));
      case "POST /api/questions/batch":
        return json(200, batch(bank, parseBody(event.body, event.isBase64Encoded)));
      default:
        throw new HttpError(404, "Rota não encontrada.");
    }
  } catch (err) {
    return handleError(err);
  }
}
