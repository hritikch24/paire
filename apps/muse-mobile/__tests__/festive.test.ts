import { FESTIVE_QUESTION, festiveIcebreakers, festiveOpen, festivePhase } from "../src/data/festive";

// Instants in India time (IST is UTC+5:30).
const ist = (local: string) => Date.parse(`${local}+05:30`);

describe("Christmas & New Year 2026 (browser app)", () => {
  it("opens at midnight 20 Dec IST and closes after 2 Jan IST", () => {
    expect(festiveOpen(ist("2026-12-19T23:59:59"))).toBe(false);
    expect(festiveOpen(ist("2026-12-20T00:00:00"))).toBe(true);
    expect(festiveOpen(ist("2027-01-02T23:59:59"))).toBe(true);
    expect(festiveOpen(ist("2027-01-03T00:00:00"))).toBe(false);
  });

  it("leads with Christmas until 25 Dec and with the New Year from 26 Dec", () => {
    expect(festivePhase(ist("2026-12-25T23:59:59"))).toBe("christmas");
    expect(festivePhase(ist("2026-12-26T00:00:00"))).toBe("newyear");
    expect(festivePhase(ist("2026-12-17T12:00:00"))).toBeNull();
  });

  it("gives two stable openers per match, and none outside the season", () => {
    const now = ist("2026-12-22T12:00:00");
    const lines = festiveIcebreakers("match-1", null, now);
    expect(lines).toHaveLength(2);
    expect(new Set(lines).size).toBe(2);
    expect(festiveIcebreakers("match-1", null, now)).toEqual(lines);
    expect(festiveIcebreakers("match-1", null, ist("2027-01-03T09:00:00"))).toEqual([]);
  });

  it("asks about their holiday plan only when it is one of the offered answers", () => {
    const now = ist("2026-12-31T12:00:00");
    expect(festiveIcebreakers("m", "NYE with friends", now)[0]).toBe('Saw "NYE with friends" on your profile. What\'s the plan?');
    expect(festiveIcebreakers("m", "<script>", now)[0]).not.toContain("<script>");
    expect(FESTIVE_QUESTION.options.every((option) => option.length <= 24)).toBe(true);
  });
});
