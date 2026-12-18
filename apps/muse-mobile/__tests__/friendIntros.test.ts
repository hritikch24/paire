import { introCandidates, pickTwo } from "../src/data/friendIntros";
import type { Duo, Match } from "../src/types/models";

const match = (id: string, other: string, extra: Partial<Match> = {}): Match =>
  ({
    id,
    kind: "pair",
    sides: {},
    participants: ["me", other],
    active: true,
    createdAt: 1,
    lastActivityAt: 1,
    profiles: { [other]: { displayName: other.toUpperCase(), photoUrl: null } },
    lastMessage: null,
    unread: {},
    lastReadAt: {},
    superLikedBy: [],
    ...extra
  }) as Match;

describe("friend introductions (app)", () => {
  it("lists the Duo partner first, then active one-to-one matches by recent activity, once each", () => {
    const duo: Duo = { id: "d", members: ["me", "pal"], profiles: { pal: { displayName: "Pal", photoUrl: null } } };
    const list = introCandidates(
      [
        match("1", "amy", { lastActivityAt: 5 }),
        match("2", "bo", { lastActivityAt: 9 }),
        match("3", "cy", { active: false }),
        match("4", "dee", { kind: "duo" }),
        match("5", "pal", { lastActivityAt: 7 })
      ],
      "me",
      duo,
      "pal"
    );
    expect(list.map((c) => c.uid)).toEqual(["pal", "bo", "amy"]);
    expect(list[0]).toMatchObject({ name: "Pal", duo: true });
    expect(list[1]).toMatchObject({ name: "BO", duo: false });
  });

  it("works without a Duo", () => {
    expect(introCandidates([match("1", "amy")], "me", null, null).map((c) => c.uid)).toEqual(["amy"]);
  });

  it("keeps at most two picks; a third replaces the earliest; tapping again removes", () => {
    let picks = pickTwo([], "a");
    picks = pickTwo(picks, "b");
    expect(picks).toEqual(["a", "b"]);
    expect(pickTwo(picks, "c")).toEqual(["b", "c"]);
    expect(pickTwo(picks, "a")).toEqual(["b"]);
  });
});
