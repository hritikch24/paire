declare const require: (name: string) => any;
declare const __dirname: string;
const { readFileSync } = require("fs");
const { join } = require("path");
import { FESTIVE_SEASON, festiveOpen } from "../src/data/festive";
import { INTRO_CITIES, homeIntroCity } from "../src/data/introCities";
import {
  MAX_NEWYEAR_PICKS,
  NEWYEAR_PICKS,
  NEWYEAR_PLANS,
  PARTY_SAFETY_NOTE,
  STRANGER_MEET,
  STRANGER_MEET_DATA_LINE,
  STRANGER_MEET_NOTE,
  STRANGER_MEET_SAFETY,
  countdownLabel,
  daysToNewYearsEve,
  knownNewYearPicks,
  meetStep,
  newYearLabels,
  strangerMeetLink,
  strangerMeetOpen,
  toggleNewYearPick
} from "../src/data/strangerMeet";

// Instants in India time (IST is UTC+5:30).
const ist = (local: string) => Date.parse(`${local}+05:30`);
const read = (file: string): string => readFileSync(join(__dirname, file), "utf8");
const server = read("../../../firebase/functions/src/lib/newYear.ts");
const serverIntro = read("../../../firebase/functions/src/introductions.ts");

describe("Stranger Meet: New Year edition (app)", () => {
  it("shares its edition id, plans and window with the server", () => {
    expect(new RegExp(`NEWYEAR_EDITION = "${STRANGER_MEET.id}"`).test(server)).toBe(true);
    const serverPicks = /NEWYEAR_PICKS = \[([^\]]+)\]/.exec(server)?.[1].match(/"([a-z]+)"/g)?.map((x: string) => x.replace(/"/g, ""));
    expect(serverPicks).toEqual([...NEWYEAR_PICKS]);
    expect(Number(/MAX_NEWYEAR_PICKS = (\d+)/.exec(server)?.[1])).toBe(MAX_NEWYEAR_PICKS);
    expect(server).toContain(`Date.parse("${STRANGER_MEET.opensOn}T00:00:00+05:30")`);
    // The server closes at 00:00 on the day after the last day (3 Jan 2027).
    expect(server).toContain('Date.parse("2027-01-03T00:00:00+05:30")');
    expect(STRANGER_MEET.lastDay).toBe("2027-01-02");
    expect(STRANGER_MEET.opensOn).toBe(FESTIVE_SEASON.opensOn);
  });

  it("uses the same cities as the introductions server", () => {
    const list = /const CITIES = \[([^\]]+)\]/.exec(serverIntro)?.[1].match(/"([^"]+)"/g)?.map((x: string) => x.replace(/"/g, ""));
    expect(list).toEqual([...INTRO_CITIES]);
    expect(homeIntroCity(" delhi ncr ")).toBe("Delhi NCR");
    expect(homeIntroCity("Atlantis")).toBeUndefined();
    expect(homeIntroCity(undefined)).toBeUndefined();
  });

  it("is open exactly while the festive layer is open", () => {
    for (const moment of ["2026-12-19T23:59:59", "2026-12-20T00:00:00", "2026-12-31T23:59:59", "2027-01-02T23:59:59", "2027-01-03T00:00:00"]) {
      expect(strangerMeetOpen(ist(moment))).toBe(festiveOpen(ist(moment)));
    }
    expect(strangerMeetOpen(ist("2027-01-02T23:59:59"))).toBe(true);
    expect(strangerMeetOpen(ist("2027-01-03T00:00:00"))).toBe(false);
  });

  it("counts calendar days to New Year's Eve in India time, and never claims anything else", () => {
    expect(daysToNewYearsEve(ist("2026-12-22T09:00:00"))).toBe(9);
    expect(countdownLabel(ist("2026-12-22T09:00:00"))).toBe("9 days to New Year's Eve");
    expect(countdownLabel(ist("2026-12-30T23:59:00"))).toBe("New Year's Eve is tomorrow");
    expect(countdownLabel(ist("2026-12-31T00:00:00"))).toBe("It's New Year's Eve");
    expect(countdownLabel(ist("2026-12-31T23:59:00"))).toBe("It's New Year's Eve");
    expect(countdownLabel(ist("2027-01-01T00:00:00"))).toBe("Happy New Year");
    // 20:00 UTC on 30 Dec is already 31 Dec in India.
    expect(countdownLabel(Date.parse("2026-12-30T20:00:00Z"))).toBe("It's New Year's Eve");
  });

  it("offers four plans, each with a label and a blurb, and caps a pick at three", () => {
    expect(NEWYEAR_PICKS).toHaveLength(4);
    for (const id of NEWYEAR_PICKS) {
      expect(NEWYEAR_PLANS[id].label).toBeTruthy();
      expect(NEWYEAR_PLANS[id].blurb.length).toBeGreaterThan(10);
    }
    let picks = toggleNewYearPick([], "countdown").picks;
    picks = toggleNewYearPick(picks, "dinner").picks;
    picks = toggleNewYearPick(picks, "lights").picks;
    expect(picks).toHaveLength(MAX_NEWYEAR_PICKS);
    expect(toggleNewYearPick(picks, "party")).toEqual({ picks, full: true });
    expect(toggleNewYearPick(picks, "dinner")).toEqual({ picks: ["countdown", "lights"], full: false });
  });

  it("drops unknown plan ids from what the server sends back", () => {
    expect(newYearLabels(["dinner", "chai", "countdown"])).toEqual(["Dinner or chai", "Midnight countdown"]);
    expect(knownNewYearPicks(["x", "party"])).toEqual(["party"]);
    expect(newYearLabels(undefined)).toEqual([]);
  });

  it("shows the step the server state calls for", () => {
    expect(meetStep("off", false, 1)).toBe(1);
    expect(meetStep("off", false, 2)).toBe(2);
    expect(meetStep("off", false, 3)).toBe(1);
    expect(meetStep(undefined, false, 2)).toBe(2);
    for (const state of ["waiting", "intro", "matched"] as const) expect(meetStep(state, false, 1)).toBe(3);
    expect(meetStep("waiting", true, 1)).toBe(1);
    expect(meetStep("waiting", true, 2)).toBe(2);
    expect(meetStep("waiting", true, 3)).toBe(1);
  });

  it("builds a UTM-tagged public link and an in-app deep link", () => {
    expect(strangerMeetLink("https://www.paire.in", "app-share")).toBe("https://www.paire.in/stranger-meet/?utm_source=app-share&utm_campaign=stranger-meet-2026");
    expect(STRANGER_MEET.appQuery).toBe("explore=newyear");
  });
});

describe("Stranger Meet copy stays honest", () => {
  const FORBIDDEN =
    /guarantee|promise|\bverified\b|vetted|trusted|curated|hurry|last chance|limited (time|spots)|spots? left|selling fast|filling fast|only \d+\b|\b\d[\d,]* (people|members|singles|others|going|joined|attending)|people (near|around) you (are|have)|you will (meet|find|match)|you'll (meet|find|match)|we(?:'ll| will) (book|host|arrange|organi[sz]e|attend)|we (book|host|arrange|organi[sz]e)|best (night|party)|safe(st)? (venue|party|space)|real people|everyone is/i;

  // Quoted strings and JSX text in the three files that carry user-facing copy.
  const copyOf = (file: string): string[] =>
    (read(file).match(/"[^"\n]{8,}"|`[^`\n]{8,}`|>[^<>{}\n]{8,}</g) ?? []).map((x: string) => x.slice(1, -1));

  it("never promises company, counts, urgency or verified people", () => {
    const strings = [
      ...Object.values(NEWYEAR_PLANS).flatMap((plan) => [plan.label, plan.blurb]),
      STRANGER_MEET_NOTE, PARTY_SAFETY_NOTE, STRANGER_MEET_DATA_LINE, ...STRANGER_MEET_SAFETY,
      ...copyOf("../src/screens/StrangerMeetScreen.tsx"),
      ...copyOf("../src/components/StrangerMeetCard.tsx"),
      ...copyOf("../src/data/strangerMeet.ts")
    ];
    for (const text of strings) expect(text).not.toMatch(FORBIDDEN);
  });

  it("states the limits plainly: 18+, public places, tell a friend, nothing hosted or vetted by Paire", () => {
    expect(STRANGER_MEET_NOTE).toContain("18+");
    expect(STRANGER_MEET_NOTE).toMatch(/doesn't host events, book tables or check venues/);
    expect(STRANGER_MEET_NOTE).toMatch(/nobody from Paire attends/);
    expect(STRANGER_MEET_NOTE).toMatch(/you each choose whether to connect/);
    expect(STRANGER_MEET_SAFETY.join(" ")).toMatch(/public place/);
    expect(STRANGER_MEET_SAFETY.join(" ")).toMatch(/friend or family member/);
    expect(PARTY_SAFETY_NOTE).toMatch(/doesn't check any party or host/);
    expect(read("../src/screens/StrangerMeetScreen.tsx")).toContain("until 2 January");
  });

  it("the data line matches what the server stores (city, plans, edition, expiry; no times or places)", () => {
    expect(STRANGER_MEET_DATA_LINE).toMatch(/city and plans until 2 January/);
    expect(server).toContain("no times or places");
  });
});
