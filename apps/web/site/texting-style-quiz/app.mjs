import quiz from "./quiz.mjs";
import { mountQuiz } from "/lab/quiz.mjs";

// Anonymous step counts for the owner's Metrics, once per page load each. Only the
// step name is sent; answers and results never leave this page.
const sent = new Set();
function track(e) {
  if (sent.has(e) || navigator.webdriver) return;
  sent.add(e);
  try { navigator.sendBeacon?.("/v/", new Blob([JSON.stringify({ p: "/texting-style-quiz/", e })], { type: "text/plain" })); } catch { /* counting is optional */ }
}

mountQuiz(quiz, { root: document.getElementById("quiz"), status: document.getElementById("status"), track });
document.addEventListener("click", (event) => {
  const a = event.target.closest?.("a[href]");
  if (a && new URL(a.href, location.href).pathname.startsWith("/app/")) track("quiz_app_opened");
});
