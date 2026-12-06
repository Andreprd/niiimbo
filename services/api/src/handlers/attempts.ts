// Lambda de tentativas e ranking.
//   GET  /api/attempts        -> últimos simulados do usuário (requer login)
//   POST /api/attempts        -> corrige e salva um simulado (requer login)
//   GET  /api/ranking/{cert}  -> melhores notas da versão prova (público)
// O login é validado pelo autorizador JWT do API Gateway (Amazon Cognito).
// Permissões: DynamoDB na tabela do app e leitura do bucket de questões.

import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import { scoreAttempt, type AttemptInput } from "../lib/attempts.ts";
import { isLevel } from "../lib/bank.ts";
import { listAttempts, saveAttempt, topScores, updateBestScore } from "../lib/db.ts";
import { assertFromCloudFront, handleError, HttpError, json, parseBody, type HttpResult } from "../lib/http.ts";
import { loadBank } from "../lib/source.ts";

type Event = APIGatewayProxyEventV2WithJWTAuthorizer;

function currentUser(event: Event) {
  const claims = event.requestContext.authorizer?.jwt?.claims ?? {};
  const sub = typeof claims.sub === "string" ? claims.sub : "";
  if (!sub) throw new HttpError(401, "Faça login para continuar.");
  // Nunca expor o e-mail no ranking: usa o nome preferido ou um apelido neutro.
  const name = typeof claims.preferred_username === "string" ? claims.preferred_username : "Candidato";
  return { sub, name: name.slice(0, 40) };
}

export async function handler(event: Event): Promise<HttpResult> {
  try {
    assertFromCloudFront(event.headers, process.env.ORIGIN_SECRET);
    switch (event.routeKey) {
      case "GET /api/attempts": {
        const user = currentUser(event);
        return json(200, { attempts: await listAttempts(user.sub, 5) });
      }
      case "POST /api/attempts": {
        const user = currentUser(event);
        const scored = scoreAttempt(parseBody<AttemptInput>(event.body, event.isBase64Encoded), await loadBank());
        const saved = await saveAttempt(user.sub, scored);
        const newBest = scored.mode === "full" ? await updateBestScore(user.sub, user.name, scored) : false;
        return json(201, { attempt: saved, newBest });
      }
      case "GET /api/ranking/{cert}": {
        const cert = event.pathParameters?.cert;
        if (!isLevel(cert)) throw new HttpError(400, "Certificação inválida.");
        return json(200, { ranking: await topScores(cert) }, 60);
      }
      default:
        throw new HttpError(404, "Rota não encontrada.");
    }
  } catch (err) {
    return handleError(err);
  }
}
