import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { scoreAttempt } from "../src/lib/attempts.ts";
import { THEME_COUNT, validateBank, type Question } from "../src/lib/bank.ts";
import { assertFromCloudFront, HttpError } from "../src/lib/http.ts";
import { batch, catalog, exam } from "../src/lib/routes.ts";
import { pickQuestions } from "../src/lib/select.ts";

const bank: Question[] = JSON.parse(readFileSync(new URL("../../../data/questions/sample.json", import.meta.url), "utf8"));

test("o banco de exemplo é válido", () => {
  assert.deepEqual(validateBank(bank, THEME_COUNT), []);
});

test("sorteio respeita o tamanho, os níveis e não repete questões", () => {
  const qs = pickQuestions(bank, ["saa", "sap"], 5);
  assert.equal(qs.length, 5);
  assert.equal(new Set(qs.map((q) => q.id)).size, 5);
  assert.ok(qs.every((q) => q.lv === "saa" || q.lv === "sap"));
  assert.equal(qs.filter((q) => q.lv === "saa").length, 3, "usa primeiro todas as questões da prova escolhida");
});

test("rodízio prioriza as questões vistas menos vezes", () => {
  const saa = bank.filter((q) => q.lv === "saa");
  const seen = { [saa[0].id]: 5, [saa[1].id]: 5 };
  const qs = pickQuestions(bank, ["saa"], 1, seen);
  assert.equal(qs[0].id, saa[2].id);
});

test("catálogo conta questões por prova e por tema", () => {
  const c = catalog(bank);
  assert.equal(c.levels.clf.count, 3);
  assert.equal(Object.values(c.levels.clf.themes).reduce((a, b) => a + b, 0), 3);
});

test("rotas rejeitam entradas inválidas", () => {
  assert.throws(() => exam(bank, { levels: ["xyz"], n: 5 }), HttpError);
  assert.throws(() => exam(bank, { levels: ["saa"], n: 1000 }), HttpError);
  assert.throws(() => batch(bank, { ids: [] }), HttpError);
  assert.equal(batch(bank, { ids: [bank[0].id, "nao-existe"] }).questions.length, 1);
});

test("a nota é recalculada no servidor a partir das respostas", () => {
  const q = bank.find((x) => x.k === "s")!;
  const p = [3, 2, 1, 0]; // alternativas exibidas na ordem inversa
  const shownCorrect = p.indexOf(q.c[0]);
  const right = scoreAttempt({ cert: q.lv, mode: "full", elapsed: 60, items: [{ id: q.id, p, a: [shownCorrect] }] }, bank);
  assert.equal(right.correct, 1);
  assert.equal(right.score, 1000);
  const wrong = scoreAttempt({ cert: q.lv, mode: "full", elapsed: 60, items: [{ id: q.id, p, a: [(shownCorrect + 1) % 4] }] }, bank);
  assert.equal(wrong.score, 100);
  assert.equal(wrong.passed, false);
});

test("tentativas com dados forjados são recusadas", () => {
  const q = bank[0];
  const n = q.o.length;
  const p = [...Array(n).keys()];
  assert.throws(() => scoreAttempt({ cert: q.lv, mode: "full", elapsed: 1, items: [{ id: "x", p, a: [] }] }, bank), HttpError);
  assert.throws(() => scoreAttempt({ cert: q.lv, mode: "full", elapsed: 1, items: [{ id: q.id, p: [0, 0, 1, 2], a: [] }] }, bank), HttpError);
  assert.throws(() => scoreAttempt({ cert: q.lv, mode: "full", elapsed: 1, items: [{ id: q.id, p, a: [0, 1, 2] }] }, bank), HttpError);
  assert.throws(() => scoreAttempt({ cert: "zzz", mode: "full", elapsed: 1, items: [{ id: q.id, p, a: [] }] }, bank), HttpError);
});

test("só aceita requisições vindas do CloudFront quando o segredo está configurado", () => {
  assert.doesNotThrow(() => assertFromCloudFront({}, undefined));
  assert.doesNotThrow(() => assertFromCloudFront({ "x-origin-verify": "segredo" }, "segredo"));
  assert.throws(() => assertFromCloudFront({ "x-origin-verify": "outro" }, "segredo"), HttpError);
  assert.throws(() => assertFromCloudFront({}, "segredo"), HttpError);
});
