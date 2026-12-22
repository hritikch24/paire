import { MUTUAL_DELETE_COOLDOWN_MS, MUTUAL_DELETE_TTL_MS, MutualDeleteState, decideRequest, requireFreshSignIn } from "../src/mutualDelete";

const NOW = 1_800_000_000_000;
const pending = (by: string, expiresAt = NOW + MUTUAL_DELETE_TTL_MS): MutualDeleteState => ({ status: "pending", requestedBy: by, requestedAt: NOW, expiresAt });

describe("delete together: who may ask, and when", () => {
  it("lets either member ask when nothing is open", () => {
    expect(decideRequest(undefined, "her", NOW)).toBe("create");
  });

  it("refuses a second request while one is open, with a message that names who has to answer", () => {
    expect(() => decideRequest(pending("her"), "her", NOW)).toThrow(/already asked/);
    expect(() => decideRequest(pending("her"), "him", NOW)).toThrow(/Open the chat to answer/);
  });

  it("lets a lapsed request be replaced", () => {
    expect(decideRequest(pending("her", NOW - 1), "him", NOW)).toBe("create");
  });

  it("stops the same person asking again for a week after a no, but lets the other person ask", () => {
    const declined: MutualDeleteState = { ...pending("her"), status: "declined", respondedBy: "him", respondedAt: NOW };
    expect(() => decideRequest(declined, "her", NOW + 1000)).toThrow(/ask again in a week/);
    expect(decideRequest(declined, "him", NOW + 1000)).toBe("create");
    expect(decideRequest(declined, "her", NOW + MUTUAL_DELETE_COOLDOWN_MS + 1)).toBe("create");
  });
});

describe("delete together: fresh sign-in", () => {
  it("accepts a sign-in from the last ten minutes", () => {
    expect(() => requireFreshSignIn(NOW / 1000 - 60, NOW)).not.toThrow();
  });

  it("refuses an old, missing or malformed sign-in time", () => {
    expect(() => requireFreshSignIn(NOW / 1000 - 3600, NOW)).toThrow(/confirm with your password or Google/);
    expect(() => requireFreshSignIn(undefined, NOW)).toThrow();
    expect(() => requireFreshSignIn("yesterday", NOW)).toThrow();
  });
});
