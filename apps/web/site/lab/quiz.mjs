import { score, sharedResult, shareLink } from "./quiz-core.mjs";

/**
 * Runs a Paire Lab quiz inside `root`. The page passes `track(step)`, its own anonymous
 * step counter; answers and results never leave the browser except in a link the
 * visitor chooses to share, which carries only the result's key.
 */
export function mountQuiz(quiz, { root, status, track }) {
  const n = quiz.questions.length;
  let picks = [];
  let message = "";

  const say = (text) => { status.textContent = ""; requestAnimationFrame(() => { status.textContent = text; }); };
  function el(tag, props = {}, ...kids) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (value !== undefined && value !== false) node.setAttribute(key, value === true ? "" : value);
    }
    node.append(...kids.filter((kid) => kid !== null && kid !== undefined && kid !== false));
    return node;
  }
  const bar = (className, percent) => { const fill = el(className === "quiz-progress" ? "span" : "i"); fill.style.width = `${percent}%`; return el("div", { class: className, "aria-hidden": "true" }, fill); };

  function ask(index, focus) {
    const question = quiz.questions[index];
    const back = index > 0 ? [el("button", { type: "button", class: "ghost small quiz-back", onclick: () => ask(index - 1, true) }, "← Back")] : [];
    root.replaceChildren(
      el("p", { class: "eyebrow" }, `QUESTION ${index + 1} OF ${n}`),
      bar("quiz-progress", (index / n) * 100),
      el("h2", { class: "quiz-q", id: "quiz-q", tabindex: "-1" }, question.q),
      el("div", { class: "quiz-options", role: "group", "aria-labelledby": "quiz-q" },
        ...question.a.map(([emoji, text], pick) => el("button", { type: "button", onclick: () => answer(index, pick) },
          el("span", { class: "emoji", "aria-hidden": "true" }, emoji), el("span", {}, text)))),
      ...back
    );
    if (focus) root.querySelector("#quiz-q").focus({ preventScroll: false });
  }

  function answer(index, pick) {
    if (index === 0) { picks = []; track("quiz_started"); }
    picks = picks.slice(0, index);
    picks[index] = pick;
    if (index + 1 < n) ask(index + 1, true);
    else { const result = score(quiz, picks); show(result.key, result.mix); }
  }

  async function copy(text, done) {
    try { await navigator.clipboard.writeText(text); say(done); return true; }
    catch { say("Couldn't copy here. Select the text and copy it instead."); return false; }
  }

  /** `mix` is present only for the visitor's own result, not for a friend's shared one. */
  function show(key, mix) {
    const type = quiz.types[key], mine = Boolean(mix);
    const link = shareLink(quiz, location.origin, key);
    message = `${quiz.shareText(type)} ${link}`;
    root.replaceChildren(el("div", { class: "quiz-result" },
      el("p", { class: "eyebrow" }, mine ? quiz.eyebrow : "A FRIEND'S RESULT"),
      el("div", { class: "big", "aria-hidden": "true" }, type.emoji),
      el("h2", { id: "result-title", tabindex: "-1" }, type.name),
      el("p", {}, type.line),
      el("div", { class: "facts" }, ...type.facts.map(([label, text]) => el("div", {}, el("strong", {}, label), text))),
      mine ? el("div", { class: "quiz-mix" }, el("strong", {}, "YOUR MIX"),
        el("ul", {}, ...mix.map(({ key: k, share }) => el("li", {},
          el("span", {}, `${quiz.types[k].emoji} ${quiz.types[k].name}`), bar("bar", share), el("b", {}, `${share}%`)))),
        el("p", { class: "fine" }, "Most people are a mix. Your answers stay on this device.")) : null,
      mine ? el("div", { class: "quiz-line" }, el("strong", {}, "A LINE FOR YOUR PROFILE"), el("p", { id: "quiz-line" }, type.profile),
        el("button", { type: "button", class: "ghost small", onclick: async () => { if (await copy(type.profile, "Line copied. Paste it into your profile.")) track("quiz_line_copied"); } }, "Copy line")) : null,
      mine ? el("div", { class: "quiz-actions" },
        el("a", { class: "ghost", target: "_blank", rel: "noopener", href: `https://wa.me/?text=${encodeURIComponent(message)}`, onclick: () => track("quiz_shared") }, "Share on WhatsApp"),
        el("button", { type: "button", class: "ghost", onclick: share }, "Share or copy link")) : null,
      el("div", { class: "quiz-actions" },
        el("a", { class: "button", href: quiz.app }, "Find your Paire ", el("span", { "aria-hidden": "true" }, "↗")),
        el("button", { type: "button", class: "ghost", onclick: () => ask(0, true) }, mine ? "Take it again" : "Take the quiz"))
    ));
    if (mine) { track("quiz_completed"); root.querySelector("#result-title").focus(); }
  }

  async function share() {
    track("quiz_shared");
    if (navigator.share) {
      try { await navigator.share({ title: quiz.shareTitle, text: message }); } catch { /* closed the share sheet */ }
    } else await copy(message, "Copied. Send it to a friend.");
  }

  const friend = sharedResult(quiz, location.search);
  if (friend) show(friend, null); else ask(0, false);
}
