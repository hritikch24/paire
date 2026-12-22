import { MAX_NEWYEAR_PICKS, NEWYEAR_CLOSES_AT, NEWYEAR_OPENS_AT, NEWYEAR_PICKS, cleanNewYearPicks, newYearOpen, sharedNewYearPicks } from "../src/lib/newYear";

const ist = (iso: string) => Date.parse(iso + "+05:30");

describe("Stranger Meet: New Year edition window (India time)", () => {
  it("opens on 20 Dec 2026 and closes at the end of 2 Jan 2027, with no gap or overlap", () => {
    expect(NEWYEAR_OPENS_AT).toBe(ist("2026-12-20T00:00:00"));
    expect(NEWYEAR_CLOSES_AT).toBe(ist("2027-01-03T00:00:00"));
    expect(newYearOpen(ist("2026-12-19T23:59:59"))).toBe(false);
    expect(newYearOpen(ist("2026-12-20T00:00:00"))).toBe(true);
    expect(newYearOpen(ist("2026-12-31T23:59:59"))).toBe(true);
    expect(newYearOpen(ist("2027-01-02T23:59:59"))).toBe(true);
    expect(newYearOpen(ist("2027-01-03T00:00:00"))).toBe(false);
  });
  it("is still 2 Jan in India when it is already evening UTC on 2 Jan, and closed once India reaches 3 Jan", () => {
    expect(newYearOpen(Date.parse("2027-01-02T18:29:59Z"))).toBe(true);
    expect(newYearOpen(Date.parse("2027-01-02T18:30:00Z"))).toBe(false);
  });
});

describe("Stranger Meet plans", () => {
  it("knows exactly four public plans and allows up to three", () => {
    expect([...NEWYEAR_PICKS]).toEqual(["countdown", "dinner", "lights", "party"]);
    expect(MAX_NEWYEAR_PICKS).toBe(3);
  });
  it("accepts 1 to 3 known plans and nothing else", () => {
    expect(cleanNewYearPicks(["countdown"])).toEqual(["countdown"]);
    expect(cleanNewYearPicks(["dinner", "lights", "party"])).toEqual(["dinner", "lights", "party"]);
    const bad = [[], ["countdown", "dinner", "lights", "party"], ["dinner", "dinner"], ["dinner", "club"], ["chai"], ["__proto__"], "dinner", null, undefined, { 0: "dinner" }];
    for (const value of bad) expect(cleanNewYearPicks(value)).toBeNull();
  });
  it("shows only the plans both people picked", () => {
    expect(sharedNewYearPicks(["countdown", "dinner"], ["dinner", "party"])).toEqual(["dinner"]);
    expect(sharedNewYearPicks(["countdown"], ["lights"])).toEqual([]);
    expect(sharedNewYearPicks(["countdown"], undefined)).toEqual([]);
    expect(sharedNewYearPicks(["chai"], ["chai"])).toEqual([]);
  });
});
