/**
 * Scoring for the Paire Lab reflection quizzes (/love-language-quiz/, /texting-style-quiz/).
 * Everything runs in the visitor's browser: answers are never sent or stored. A share
 * link carries only the result's short key, which the visitor chooses to send.
 */

const TYPE_FIELDS = ["emoji", "name", "line", "profile"];

/** Problems with a quiz definition; an empty list means it is usable. */
export function validateQuiz(quiz) {
  const problems = [];
  const keys = Object.keys(quiz?.types ?? {});
  if (!/^\/[a-z0-9-]+\/$/.test(quiz?.path ?? "")) problems.push("path must look like /name/");
  if (keys.length < 2) problems.push("needs at least two result types");
  for (const key of keys) {
    if (!/^[a-z]{2,12}$/.test(key)) problems.push(`type key ${key} must be 2-12 lowercase letters`);
    const type = quiz.types[key];
    for (const field of TYPE_FIELDS) if (typeof type[field] !== "string" || !type[field].trim()) problems.push(`${key}.${field} is missing`);
    if (!Array.isArray(type.facts) || !type.facts.length || type.facts.some((f) => !Array.isArray(f) || f.length !== 2 || !f[0] || !f[1])) problems.push(`${key}.facts must be [label, text] pairs`);
  }
  if (!Array.isArray(quiz?.questions) || quiz.questions.length < 4) problems.push("needs at least four questions");
  (quiz?.questions ?? []).forEach((question, index) => {
    if (typeof question.q !== "string" || !question.q.trim()) problems.push(`question ${index + 1} has no text`);
    const picked = (question.a ?? []).map((option) => option?.[2]);
    // One option per result type keeps every result equally reachable.
    if (picked.length !== keys.length || keys.some((key) => !picked.includes(key))) problems.push(`question ${index + 1} needs exactly one option for each result type`);
    if ((question.a ?? []).some((option) => !Array.isArray(option) || option.length !== 3 || !option[0] || !option[1])) problems.push(`question ${index + 1} options must be [emoji, text, type]`);
  });
  return problems;
}

/**
 * The result for a set of picks (one option index per question). Highest total wins; a
 * tie goes to the leader picked most recently, so the last answers settle it.
 */
export function score(quiz, picks) {
  const keys = Object.keys(quiz.types);
  const totals = Object.fromEntries(keys.map((key) => [key, 0]));
  const last = {};
  picks.forEach((pick, index) => {
    const key = quiz.questions[index]?.a[pick]?.[2];
    if (!Object.hasOwn(totals, key)) return;
    totals[key] += 1;
    last[key] = index;
  });
  const best = Math.max(...Object.values(totals));
  const key = keys.filter((k) => totals[k] === best).sort((a, b) => (last[b] ?? -1) - (last[a] ?? -1))[0];
  return { key, totals, mix: mix(totals, key) };
}

/**
 * Each type's share of the answers in whole percent, largest first (ties keep quiz order).
 * Largest-remainder rounding, so the shares always add up to exactly 100. `first`, the
 * quiz result, wins any tie so the top of the mix always matches the result shown.
 */
export function mix(totals, first) {
  const entries = Object.entries(totals);
  const sum = entries.reduce((total, [, count]) => total + count, 0);
  if (!sum) return entries.map(([key]) => ({ key, share: 0 }));
  const rows = entries.map(([key, count], order) => {
    const exact = (count / sum) * 100;
    return { key, order: key === first ? -1 : order, count, share: Math.floor(exact), rest: exact - Math.floor(exact) };
  });
  let left = 100 - rows.reduce((total, row) => total + row.share, 0);
  for (const row of [...rows].sort((a, b) => b.rest - a.rest || b.count - a.count || a.order - b.order)) {
    if (left <= 0) break;
    row.share += 1; left -= 1;
  }
  return rows.sort((a, b) => b.share - a.share || a.order - b.order).map(({ key, share }) => ({ key, share }));
}

/** A result key from a shared link's ?r=, or null when it isn't one of this quiz's types. */
export function sharedResult(quiz, search) {
  const key = new URLSearchParams(search).get("r");
  return key && Object.hasOwn(quiz.types, key) ? key : null;
}

export function shareLink(quiz, origin, key) {
  return `${origin}${quiz.path}?r=${encodeURIComponent(key)}&utm_source=quiz_share`;
}
