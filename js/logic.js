const plain = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l");

export function filterTerms(terms, query, topic) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return terms.filter((t) => (!topic || t.topic === topic) && words.every((word) => plain(`${t.name} ${t.text}`).includes(word)));
}

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function newQuiz(questions, random = Math.random) {
  return {
    index: 0, score: 0, picked: null,
    questions: shuffle(questions, random).map((q) => ({ ...q, options: shuffle(q.options.map((text, i) => ({ text, correct: i === q.answer })), random) }))
  };
}

export function pick(quiz, option) {
  if (quiz.picked !== null) return quiz;
  return { ...quiz, picked: option, score: quiz.score + (quiz.questions[quiz.index].options[option].correct ? 1 : 0) };
}

export const advance = (quiz) => (quiz.picked === null ? quiz : { ...quiz, index: quiz.index + 1, picked: null });
export const isFinished = (quiz) => quiz.index >= quiz.questions.length;

export function publicProjects(list, owner) {
  return list.filter((r) => !r.fork && !r.archived && r.description && r.name.toLowerCase() !== owner.toLowerCase())
    .map((r) => ({
      name: r.name, description: r.description, language: r.language ?? "", url: r.html_url, updated: r.pushed_at,
      demo: r.has_pages ? `https://${owner.toLowerCase()}.github.io/${r.name}/` : null,
      image: `https://raw.githubusercontent.com/${owner}/${r.name}/${r.default_branch}/docs/screenshot.png`
    }))
    .sort((a, b) => Boolean(b.demo) - Boolean(a.demo) || b.updated.localeCompare(a.updated));
}
