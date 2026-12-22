import { QUESTIONS, TERMS } from "./data.js";
import { advance, filterTerms, isFinished, newQuiz, pick, publicProjects } from "./logic.js";
import { el, read, write } from "../ui.js";

const OWNER = "Kacpero1406";
const heading = (title, lead) => [el("h1", { textContent: title }), el("p", { className: "lead", textContent: lead })];
const best = () => Number(read("quiz-best")) || 0;

function pageLink(page, text, className = "") {
  const link = el("a", { href: `?strona=${page}`, textContent: text, className });
  link.dataset.page = page;
  return link;
}

function start(outlet) {
  const tile = (page, title, text) => el("section", { className: "card" }, el("h2", {}, pageLink(page, title)), el("p", { textContent: text }));
  outlet.append(...heading("Baza wiedzy o cyberbezpieczeństwie", "Krótkie definicje, quiz i projekty w jednej aplikacji bez frameworka."),
    el("div", { className: "tiles" },
      tile("slownik", "Słownik", `${TERMS.length} pojęć opisanych jednym lub dwoma zdaniami.`),
      tile("quiz", "Quiz", best() ? `Twój najlepszy wynik: ${best()} z ${QUESTIONS.length}.` : `${QUESTIONS.length} pytań z wyjaśnieniem każdej odpowiedzi.`),
      tile("projekty", "Projekty", "Moje repozytoria pobierane na żywo z GitHuba.")));
}

function glossary(outlet) {
  const search = el("input", { type: "search", placeholder: "Szukaj pojęcia", ariaLabel: "Szukaj pojęcia", autocomplete: "off" });
  const topic = el("select", { ariaLabel: "Temat" }, new Option("Wszystkie tematy", ""), ...[...new Set(TERMS.map((t) => t.topic))].sort((a, b) => a.localeCompare(b, "pl")).map((t) => new Option(t, t)));
  const count = el("p", { className: "note" });
  const list = el("dl", { className: "terms" });
  const render = () => {
    const found = filterTerms(TERMS, search.value, topic.value);
    count.textContent = found.length ? `Pojęcia: ${found.length}` : "Nie znaleziono pojęcia.";
    list.replaceChildren(...found.map((t) => el("div", {}, el("dt", { textContent: t.name }), el("dd", {}, t.text, el("small", { textContent: t.topic })))));
  };
  search.addEventListener("input", render);
  topic.addEventListener("change", render);
  outlet.append(...heading("Słownik", "Najważniejsze pojęcia, które pojawiają się w pracy i w wiadomościach."), el("div", { className: "row filters" }, search, topic), count, list);
  render();
}

function quiz(outlet) {
  let state = newQuiz(QUESTIONS);
  const box = el("section", { className: "card quiz" });
  const render = () => {
    if (isFinished(state)) {
      const record = state.score > best();
      if (record) write("quiz-best", String(state.score));
      const again = el("button", { type: "button", className: "primary", textContent: "Jeszcze raz" });
      again.addEventListener("click", () => { state = newQuiz(QUESTIONS); render(); });
      box.replaceChildren(el("h2", { textContent: `Wynik: ${state.score} z ${state.questions.length}` }),
        el("p", { textContent: record ? "To Twój nowy rekord." : `Najlepszy wynik: ${best()}.` }), el("div", { className: "row" }, again, pageLink("slownik", "Otwórz słownik")));
      return;
    }
    const question = state.questions[state.index];
    const answered = state.picked !== null;
    const next = el("button", { type: "button", className: "primary", textContent: state.index + 1 === state.questions.length ? "Pokaż wynik" : "Dalej" });
    next.addEventListener("click", () => { state = advance(state); render(); });
    box.replaceChildren(el("p", { className: "note", textContent: `Pytanie ${state.index + 1} z ${state.questions.length} · punkty: ${state.score}` }), el("h2", { textContent: question.text }),
      el("div", { className: "answers" }, ...question.options.map((option, i) => {
        const mark = answered && option.correct ? "correct" : answered && i === state.picked ? "wrong" : "";
        const button = el("button", { type: "button", textContent: option.text, className: mark, disabled: answered });
        button.addEventListener("click", () => { state = pick(state, i); render(); });
        return button;
      })),
      ...(answered ? [el("div", { className: "why" }, el("p", {}, el("strong", { textContent: question.options[state.picked].correct ? "Dobrze. " : "Nie tym razem. " }), question.why), next)] : []));
    if (answered) next.focus();
  };
  render();
  outlet.append(...heading("Quiz", "Kolejność pytań i odpowiedzi jest losowa."), box);
}

async function loadProjects() {
  const cached = sessionStorage.getItem("projects");
  if (cached) return JSON.parse(cached);
  const response = await fetch(`https://api.github.com/users/${OWNER}/repos?per_page=100`);
  if (!response.ok) throw new Error(response.status === 403 ? "GitHub ogranicza liczbę zapytań, spróbuj za godzinę" : `GitHub odpowiedział kodem ${response.status}`);
  const projects = publicProjects(await response.json(), OWNER);
  sessionStorage.setItem("projects", JSON.stringify(projects));
  return projects;
}

function projects(outlet) {
  const status = el("p", { className: "note", textContent: "Pobieram listę z GitHuba…" });
  const grid = el("div", { className: "projects" });
  const preview = el("img", { alt: "" });
  const close = el("button", { type: "button", textContent: "Zamknij" });
  const dialog = el("dialog", {}, preview, close);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.src = target.dataset.src;
      observer.unobserve(target);
    }
  }, { rootMargin: "200px" });
  let active = true;
  outlet.append(...heading("Projekty", "Obrazy ładują się dopiero przy przewijaniu. Kliknij, aby powiększyć."), status, grid, dialog);
  loadProjects().then((list) => {
    if (!active) return;
    status.textContent = `Projekty: ${list.length}`;
    grid.replaceChildren(...list.map((project) => {
      const image = el("img", { alt: `Zrzut ekranu: ${project.name}` });
      image.dataset.src = project.image;
      const open = el("button", { type: "button", className: "shot", ariaLabel: `Powiększ zrzut: ${project.name}` }, image);
      image.addEventListener("error", () => open.remove());
      open.addEventListener("click", () => { preview.src = image.src; preview.alt = image.alt; dialog.showModal(); });
      observer.observe(image);
      return el("section", { className: "card" }, open, el("h2", { textContent: project.name }), el("p", { textContent: project.description }),
        el("p", { className: "note", textContent: project.language }), el("div", { className: "row" }, el("a", { href: project.url, textContent: "Kod" }), project.demo ? el("a", { href: project.demo, textContent: "Otwórz" }) : null));
    }));
  }).catch((error) => { if (active) status.textContent = `Nie udało się pobrać projektów: ${error.message}.`; });
  return () => { active = false; observer.disconnect(); };
}

export const MISSING = {
  title: "Nie ma takiej strony",
  render: (outlet) => { outlet.append(...heading("Nie ma takiej strony", "Adres jest błędny albo strona została usunięta."), pageLink("start", "Wróć na początek")); }
};

export const PAGES = {
  start: { title: "Start", render: start },
  slownik: { title: "Słownik", render: glossary },
  quiz: { title: "Quiz", render: quiz },
  projekty: { title: "Projekty", render: projects }
};
