import { MAX_WEEKEND_PICKS, WEEKEND_LABELS, WEEKEND_PICKS, togglePick, weekendLabel, weekendLabels } from "../src/data/weekend";

const ist = (iso: string) => Date.parse(iso + "+05:30");

describe("Paire Weekend (app)", () => {
  it("names this weekend in India time, Monday to Sunday", () => {
    expect(weekendLabel(ist("2026-12-18T22:00:00"))).toBe("Sat 19 – Sun 20 Dec");
    expect(weekendLabel(ist("2026-12-20T23:59:00"))).toBe("Sat 19 – Sun 20 Dec");
    expect(weekendLabel(ist("2026-12-21T00:00:00"))).toBe("Sat 26 – Sun 27 Dec");
    expect(weekendLabel(ist("2027-01-28T10:00:00"))).toBe("Sat 30 – Sun 31 Jan");
    expect(weekendLabel(ist("2026-10-29T10:00:00"))).toBe("Sat 31 Oct – Sun 1 Nov");
  });
  it("keeps the same activity ids as the server, each with a label", () => {
    expect(WEEKEND_PICKS).toEqual(["chai", "walk", "food", "museum", "movie", "music", "games", "sports"]);
    for (const pick of WEEKEND_PICKS) expect(WEEKEND_LABELS[pick]).toBeTruthy();
    expect(weekendLabels(["walk", "unknown", "chai"])).toEqual(["A walk", "Chai or coffee"]);
    expect(weekendLabels(undefined)).toEqual([]);
  });
  it("allows up to three picks and says when it's full", () => {
    let picks = togglePick([], "chai").picks;
    picks = togglePick(picks, "walk").picks;
    picks = togglePick(picks, "food").picks;
    expect(picks).toHaveLength(MAX_WEEKEND_PICKS);
    expect(togglePick(picks, "music")).toEqual({ picks, full: true });
    expect(togglePick(picks, "walk")).toEqual({ picks: ["chai", "food"], full: false });
  });
});
