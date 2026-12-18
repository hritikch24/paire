import { afterYes, introPair, introducerName } from "../src/lib/friendIntros";

describe("friend introductions", () => {
  it("accepts two different people other than the caller, sorted", () => {
    expect(introPair("me", "zed", "amy")).toEqual(["amy", "zed"]);
    expect(introPair("me", "amy", "zed")).toEqual(["amy", "zed"]);
  });

  it("refuses the caller, duplicates, missing and malformed ids", () => {
    expect(introPair("me", "me", "amy")).toBeNull();
    expect(introPair("me", "amy", "me")).toBeNull();
    expect(introPair("me", "amy", "amy")).toBeNull();
    expect(introPair("me", "amy", undefined)).toBeNull();
    expect(introPair("me", 42, "amy")).toBeNull();
    expect(introPair("me", "amy", "../users/x")).toBeNull();
    expect(introPair("me", "amy", "")).toBeNull();
  });

  it("makes a match only when the other person already said yes", () => {
    expect(afterYes({ other: true }, "other")).toBe("matched");
    expect(afterYes({ me: true }, "other")).toBe("waiting");
    expect(afterYes({}, "other")).toBe("waiting");
    expect(afterYes(undefined, "other")).toBe("waiting");
    expect(afterYes({ other: "yes" }, "other")).toBe("waiting");
  });

  it("shows the introducer's first name, or a neutral fallback", () => {
    expect(introducerName("Aarav Mehta")).toBe("Aarav");
    expect(introducerName("  ")).toBe("A friend");
    expect(introducerName(undefined)).toBe("A friend");
  });
});
