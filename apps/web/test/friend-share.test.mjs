import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { FRIEND_DISCLOSURE, FRIEND_TEXT, friendLink } from "../site/friend-share.mjs";

const web = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(resolve(web, path), "utf8");

test("the friend link is the home page tagged utm_source=share, with only a plain campaign word", () => {
  assert.equal(friendLink("https://www.paire.in", "date-duet"), "https://www.paire.in/?utm_source=share&utm_medium=friend&utm_campaign=date-duet");
  assert.equal(friendLink("https://www.paire.in", "vouch"), "https://www.paire.in/?utm_source=share&utm_medium=friend&utm_campaign=vouch");
  assert.equal(friendLink("https://www.paire.in", "<x>"), "https://www.paire.in/?utm_source=share&utm_medium=friend");
});

test("the shared text and every block carry the four disclosures and no claims", () => {
  for (const fact of ["18+ only", "our own app", "Sending messages is paid", "Meet in public places"]) assert.ok(FRIEND_DISCLOSURE.includes(fact));
  assert.match(FRIEND_TEXT, /18\+/); assert.match(FRIEND_TEXT, /sending messages is paid/);
  assert.doesNotMatch(FRIEND_TEXT, /guarantee|verified|safe|\bAI\b|\d+\s*(?:members|users|matches)/i);
  for (const [page, script, campaign] of [["date-duet/index.html", "date-duet/app.mjs", "date-duet"], ["vouch/index.html", "vouch/app.mjs", "vouch"]]) {
    const html = read(`site/${page}`);
    assert.equal((html.match(/id="friend-share"/g) ?? []).length, 1, page);
    assert.match(html, /data-friend-share>Send to a single friend/);
    assert.ok(html.includes(FRIEND_DISCLOSURE), page);
    const js = read(`site/${script}`);
    assert.match(js, /from ['"]\/friend-share\.mjs['"]/);
    assert.match(js, new RegExp(`campaign:\\s*['"]${campaign}['"]`));
  }
  // The module sends nothing itself and stores nothing.
  assert.doesNotMatch(read("site/friend-share.mjs"), /fetch\(|sendBeacon|localStorage|sessionStorage|document\.cookie/);
});
