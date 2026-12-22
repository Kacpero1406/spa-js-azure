import test from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS, TERMS } from "../js/data.js";
import { advance, filterTerms, isFinished, newQuiz, pick, publicProjects, shuffle } from "../js/logic.js";
import { parseRoute } from "../js/router.js";

const pages = { start: {}, quiz: {} };

test("router rozpoznaje strony i błędne adresy", () => {
  assert.equal(parseRoute("", pages, "start"), "start");
  assert.equal(parseRoute("?strona=quiz", pages, "start"), "quiz");
  assert.equal(parseRoute("?strona=nic", pages, "start"), null);
  assert.equal(parseRoute("?strona=toString", pages, "start"), null);
});

test("wyszukiwarka nie zwraca uwagi na polskie znaki i wielkość liter", () => {
  assert.deepEqual(filterTerms(TERMS, "PODSZYWANIE", "").map((t) => t.name), ["Phishing"]);
  assert.deepEqual(filterTerms(TERMS, "zaszyfrowany zolw", ""), []);
  assert.ok(filterTerms(TERMS, "sol", "Kryptografia").some((t) => t.name.startsWith("Salt")));
  assert.equal(filterTerms(TERMS, "", "").length, TERMS.length);
});

test("dane słownika i quizu są kompletne", () => {
  assert.equal(new Set(TERMS.map((t) => t.name)).size, TERMS.length);
  for (const q of QUESTIONS) assert.ok(q.options[q.answer] && q.why && new Set(q.options).size === q.options.length, q.text);
});

test("tasowanie zachowuje wszystkie elementy", () => {
  assert.deepEqual(shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4]);
});

test("quiz liczy tylko pierwszą odpowiedź", () => {
  let quiz = newQuiz(QUESTIONS);
  const correct = () => quiz.questions[quiz.index].options.findIndex((o) => o.correct);
  assert.equal(advance(quiz), quiz);
  quiz = pick(quiz, (correct() + 1) % 3);
  assert.equal(pick(quiz, correct()).score, 0);
  quiz = advance(quiz);
  while (!isFinished(quiz)) quiz = advance(pick(quiz, correct()));
  assert.equal(quiz.score, QUESTIONS.length - 1);
});

test("lista projektów pomija forki, archiwa i profil", () => {
  const repo = (name, extra = {}) => ({ name, description: "x", fork: false, archived: false, language: null, html_url: "u", pushed_at: "2026-01-01", default_branch: "main", has_pages: false, ...extra });
  const list = publicProjects([repo("a"), repo("b", { has_pages: true }), repo("c", { fork: true }), repo("d", { archived: true }), repo("Jan"), repo("e", { description: null })], "Jan");
  assert.deepEqual(list.map((p) => p.name), ["b", "a"]);
  assert.equal(list[0].demo, "https://jan.github.io/b/");
});
