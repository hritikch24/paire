import { cleanPicks, sharedPicks, weekendEnds, weekendKey, weekStart } from "../src/lib/weekend";

const ist = (iso: string) => Date.parse(iso + "+05:30");

describe("Paire Weekend weeks (India time)", () => {
  it("runs Monday 00:00 to Sunday 24:00 IST and is named by its Saturday", () => {
    expect(new Date(weekStart(ist("2026-12-18T22:00:00"))).toISOString()).toBe("2026-12-13T18:30:00.000Z");
    expect(weekendKey(ist("2026-12-18T22:00:00"))).toBe("2026-12-19");
    expect(weekendKey(ist("2026-12-14T00:00:00"))).toBe("2026-12-19");
    expect(weekendKey(ist("2026-12-20T23:59:59"))).toBe("2026-12-19");
    expect(weekendKey(ist("2026-12-21T00:00:00"))).toBe("2026-12-26");
    // A UTC date that is still Sunday is already Monday in India.
    expect(weekendKey(Date.parse("2026-12-20T19:00:00Z"))).toBe("2026-12-26");
  });
  it("ends a plan at the next Monday 00:00 IST, across a year end", () => {
    expect(weekendEnds(ist("2026-12-18T09:00:00"))).toBe(ist("2026-12-21T00:00:00"));
    expect(weekendKey(ist("2026-12-31T12:00:00"))).toBe("2027-01-02");
    expect(weekendEnds(ist("2026-12-31T12:00:00"))).toBe(ist("2027-01-04T00:00:00"));
  });
});

describe("Paire Weekend picks", () => {
  it("accepts 1 to 3 known activities and nothing else", () => {
    expect(cleanPicks(["chai", "walk"])).toEqual(["chai", "walk"]);
    expect(cleanPicks(["chai", "walk", "food"])).toEqual(["chai", "walk", "food"]);
    for (const bad of [[], ["chai", "walk", "food", "music"], ["chai", "chai"], ["chai", "bar"], ["__proto__"], "chai", null, { 0: "chai" }]) {
      expect(cleanPicks(bad)).toBeNull();
    }
  });
  it("shares only what both picked", () => {
    expect(sharedPicks(["chai", "walk"], ["walk", "movie"])).toEqual(["walk"]);
    expect(sharedPicks(["chai"], ["movie"])).toEqual([]);
    expect(sharedPicks(["chai"], undefined)).toEqual([]);
  });
});
