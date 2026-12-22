import { deleteDoc, doc, getDoc, setDoc } from "@firebase/firestore/dist/index.cjs.js";
import { loadPhone, removePhone, savePhone } from "../src/services/phoneService";

jest.mock("../src/services/firebase", () => ({ db: { name: "db" } }));
jest.mock("../src/services/supportMode", () => ({ isSupportView: false }));

const NUMBER = "+919876543210";
const mocked = (fn: unknown) => fn as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  mocked(doc).mockImplementation(((_db: unknown, ...segments: string[]) => ({ path: segments.join("/") })) as never);
});

describe("phoneService", () => {
  it("keeps the number in the owner-only private document, unverified, with exactly the fields the rules allow", async () => {
    const now = jest.spyOn(Date, "now").mockReturnValue(1234);
    await savePhone("alexa", { e164: NUMBER, country: "IN" });
    expect(setDoc).toHaveBeenCalledWith({ path: "users/alexa/private/phone" }, { e164: NUMBER, country: "IN", verified: false, updatedAt: 1234 });
    expect(mocked(setDoc).mock.calls[0]).toHaveLength(2); // a whole document, not a merge
    now.mockRestore();
  });

  it("refuses something that isn't E.164 before it reaches Firestore", async () => {
    await expect(savePhone("alexa", { e164: "98765 43210", country: "IN" })).rejects.toThrow();
    expect(setDoc).not.toHaveBeenCalled();
  });

  it("removes the document", async () => {
    await removePhone("alexa");
    expect(deleteDoc).toHaveBeenCalledWith({ path: "users/alexa/private/phone" });
  });

  it("loads the saved number, or null when there is none, it is malformed, or it can't be read", async () => {
    mocked(getDoc).mockResolvedValueOnce({ exists: () => true, data: () => ({ e164: NUMBER, country: "IN" }) } as never);
    await expect(loadPhone("alexa")).resolves.toEqual({ e164: NUMBER, country: "IN" });
    mocked(getDoc).mockResolvedValueOnce({ exists: () => false, data: () => undefined } as never);
    await expect(loadPhone("alexa")).resolves.toBeNull();
    mocked(getDoc).mockResolvedValueOnce({ exists: () => true, data: () => ({ e164: "garbage" }) } as never);
    await expect(loadPhone("alexa")).resolves.toBeNull();
    mocked(getDoc).mockRejectedValueOnce(new Error("permission-denied"));
    await expect(loadPhone("alexa")).resolves.toBeNull();
  });

  it("never writes the number to the console, even when saving fails", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((level) => jest.spyOn(console, level).mockImplementation(() => undefined));
    mocked(setDoc).mockRejectedValueOnce(new Error("offline"));
    await expect(savePhone("alexa", { e164: NUMBER, country: "IN" })).rejects.toThrow("offline");
    await loadPhone("alexa");
    for (const spy of spies) {
      expect(JSON.stringify(spy.mock.calls)).not.toContain("9876543210");
      spy.mockRestore();
    }
  });
});
