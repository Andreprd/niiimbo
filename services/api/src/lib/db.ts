// Acesso ao DynamoDB (single-table design).
//
//   PK = USER#<sub>    SK = ATTEMPT#<iso>#<id>   -> tentativa de um usuário
//   PK = RANK#<cert>   SK = USER#<sub>           -> melhor nota do usuário na prova
//   GSI1: gsi1pk = RANK#<cert>, gsi1sk = <nota>  -> ranking ordenado por nota

import { randomUUID } from "node:crypto";
import { ConditionalCheckFailedException, DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { ScoredAttempt } from "./attempts.ts";

const doc = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});

function table(): string {
  const name = process.env.TABLE_NAME;
  if (!name) throw new Error("TABLE_NAME não configurado");
  return name;
}

export async function saveAttempt(userId: string, attempt: ScoredAttempt) {
  const date = new Date().toISOString();
  const item = { pk: `USER#${userId}`, sk: `ATTEMPT#${date}#${randomUUID()}`, date, ...attempt };
  await doc.send(new PutCommand({ TableName: table(), Item: item }));
  return item;
}

export async function listAttempts(userId: string, limit = 5) {
  const res = await doc.send(new QueryCommand({
    TableName: table(),
    KeyConditionExpression: "pk = :pk AND begins_with(sk, :prefix)",
    ExpressionAttributeValues: { ":pk": `USER#${userId}`, ":prefix": "ATTEMPT#" },
    ScanIndexForward: false,
    Limit: limit,
  }));
  return res.Items ?? [];
}

/** Grava a nota só se for maior que a melhor nota anterior do usuário. */
export async function updateBestScore(userId: string, displayName: string, attempt: ScoredAttempt) {
  try {
    await doc.send(new UpdateCommand({
      TableName: table(),
      Key: { pk: `RANK#${attempt.cert}`, sk: `USER#${userId}` },
      UpdateExpression: "SET score = :s, gsi1pk = :g, gsi1sk = :s, #n = :n, #at = :at",
      ConditionExpression: "attribute_not_exists(score) OR score < :s",
      ExpressionAttributeNames: { "#n": "name", "#at": "at" },
      ExpressionAttributeValues: {
        ":s": attempt.score,
        ":g": `RANK#${attempt.cert}`,
        ":n": displayName,
        ":at": new Date().toISOString(),
      },
    }));
    return true;
  } catch (err) {
    if (err instanceof ConditionalCheckFailedException) return false;
    throw err;
  }
}

export async function topScores(cert: string, limit = 50) {
  const res = await doc.send(new QueryCommand({
    TableName: table(),
    IndexName: "gsi1",
    KeyConditionExpression: "gsi1pk = :g",
    ExpressionAttributeValues: { ":g": `RANK#${cert}` },
    ScanIndexForward: false,
    Limit: limit,
  }));
  return (res.Items ?? []).map((i) => ({ name: i.name as string, score: i.score as number, at: i.at as string }));
}
