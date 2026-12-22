import {
  DEFAULT_PHONE_COUNTRY,
  PHONE_COUNTRIES,
  formatPhone,
  isE164,
  maskPhone,
  parsePhone,
  phoneCountryForMarket,
  toEditable
} from "../src/utils/phone";

const ok = (input: string, country: string) => {
  const result = parsePhone(input, country);
  if (!result.ok) throw new Error(`expected ${input} (${country}) to be valid: ${result.message}`);
  return result;
};

describe("India (Paire's default market)", () => {
  it("defaults to India and +91", () => {
    expect(DEFAULT_PHONE_COUNTRY).toBe("IN");
    expect(phoneCountryForMarket("paire")).toBe("IN");
    expect(phoneCountryForMarket("unknown")).toBe("IN");
  });

  it.each([
    ["98765 43210", "+919876543210"],
    ["9876543210", "+919876543210"],
    ["098765 43210", "+919876543210"],
    ["98765-43210", "+919876543210"],
    ["(98765) 43210", "+919876543210"],
    ["+91 98765 43210", "+919876543210"],
    ["+91-9876543210", "+919876543210"],
    ["0091 9876543210", "+919876543210"],
    ["91 98765 43210", "+919876543210"],
    ["6000000001", "+916000000001"]
  ])("normalises %s to %s", (input, e164) => {
    expect(ok(input, "IN").e164).toBe(e164);
  });

  it.each([
    "12345 67890", // Indian mobiles start 6 to 9
    "98765 4321", // too short
    "98765 432100", // too long
    "9999999999", // all the same digit
    "5876543210"
  ])("rejects %s with a friendly message", (input) => {
    const result = parsePhone(input, "IN");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe("invalid");
      expect(result.message).toContain("10-digit Indian mobile number");
    }
  });
});

describe("other markets", () => {
  it("United States and Canada: 10 digits, area code and exchange start 2 to 9, optional leading 1", () => {
    expect(ok("(415) 555-0132", "US").e164).toBe("+14155550132");
    expect(ok("1 415 555 0132", "US").e164).toBe("+14155550132");
    expect(ok("604.555.0132", "CA")).toMatchObject({ e164: "+16045550132", country: "CA" });
    expect(parsePhone("(115) 555-0132", "US").ok).toBe(false);
    expect(parsePhone("(415) 155-0132", "US").ok).toBe(false);
    expect(parsePhone("415 555 013", "US").ok).toBe(false);
  });

  it("United Kingdom: mobile after the trunk 0", () => {
    expect(ok("07400 123456", "GB").e164).toBe("+447400123456");
    expect(ok("7400123456", "GB").e164).toBe("+447400123456");
    expect(ok("+44 7400 123456", "GB").e164).toBe("+447400123456");
    expect(parsePhone("020 7946 0958", "GB").ok).toBe(false); // London landline
    expect(parsePhone("07000 123456", "GB").ok).toBe(false); // 070 is not a mobile range
  });

  it("France: 06 or 07 mobile", () => {
    expect(ok("06 12 34 56 78", "FR").e164).toBe("+33612345678");
    expect(ok("7 12 34 56 78", "FR").e164).toBe("+33712345678");
    expect(parsePhone("01 23 45 67 89", "FR").ok).toBe(false); // Paris landline
    expect(parsePhone("06 12 34 56", "FR").ok).toBe(false);
  });

  it("other countries: 6 to (15 - calling code length) digits", () => {
    expect(ok("0412 345 678", "AU").e164).toBe("+61412345678");
    expect(ok("50 123 4567", "AE").e164).toBe("+971501234567");
    expect(parsePhone("12345", "AU").ok).toBe(false);
    expect(parsePhone("1".repeat(14) + "2", "AU").ok).toBe(false);
  });

  it("sets the sister app's markets", () => {
    expect(phoneCountryForMarket("amoetta")).toBe("US");
    for (const iso of ["US", "GB", "CA", "FR", "IN"]) expect(PHONE_COUNTRIES.some((country) => country.iso === iso)).toBe(true);
  });
});

describe("country code typed with the number", () => {
  it("wins over the picker", () => {
    expect(ok("+44 7400 123456", "IN")).toMatchObject({ e164: "+447400123456", country: "GB" });
    expect(ok("+1 415 555 0132", "IN")).toMatchObject({ e164: "+14155550132", country: "US" });
    expect(ok("+33 6 12 34 56 78", "US")).toMatchObject({ e164: "+33612345678", country: "FR" });
  });

  it("keeps the picked country when it shares the calling code", () => {
    expect(ok("+1 604 555 0132", "CA").country).toBe("CA");
  });

  it("accepts a well-formed number from a country that isn't in the list", () => {
    expect(ok("+998 90 123 4567", "IN")).toMatchObject({ e164: "+998901234567", country: "ZZ" });
    expect(parsePhone("+998 1", "IN").ok).toBe(false);
  });
});

describe("rejects things that are not numbers", () => {
  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["call me", "characters"],
    ["98765x43210", "characters"],
    ["98765+43210", "characters"],
    ["+", "invalid"],
    ["+91", "invalid"],
    ["0000000000", "invalid"]
  ])("%j → %s", (input, reason) => {
    const result = parsePhone(input, "IN");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe(reason);
      expect(result.message.length).toBeGreaterThan(10);
    }
  });

  it("never returns a number longer than 15 digits", () => {
    for (const country of PHONE_COUNTRIES) {
      const result = parsePhone("9".repeat(5) + "87654321098", country.iso);
      if (result.ok) expect(result.e164.length).toBeLessThanOrEqual(16);
    }
  });
});

describe("stored values", () => {
  it("isE164 matches the Firestore rule", () => {
    expect(isE164("+919876543210")).toBe(true);
    expect(isE164("+1234567")).toBe(true);
    expect(isE164("919876543210")).toBe(false);
    expect(isE164("+0123456789")).toBe(false);
    expect(isE164("+123456")).toBe(false);
    expect(isE164("+1234567890123456")).toBe(false);
    expect(isE164("+91 98765 43210")).toBe(false);
  });

  it("formats for the member's own screen", () => {
    expect(formatPhone("+919876543210")).toBe("+91 98765 43210");
    expect(formatPhone("+14155550132")).toBe("+1 (415) 555-0132");
    expect(formatPhone("+447400123456")).toBe("+44 7400 123456");
    expect(formatPhone("+33612345678")).toBe("+33 6 12 34 56 78");
    expect(formatPhone("+61412345678")).toBe("+61 412345678");
  });

  it("masks all but the last three digits (nothing else reaches a log)", () => {
    expect(maskPhone("+919876543210")).toBe("+91 •••••••210");
    expect(maskPhone("+919876543210")).not.toContain("9876");
    expect(maskPhone("not a number")).toBe("•••");
  });

  it("splits a stored number back into picker and text, and round-trips", () => {
    expect(toEditable("+919876543210")).toEqual({ country: "IN", text: "98765 43210" });
    expect(toEditable("+16045550132", "CA")).toEqual({ country: "CA", text: "(604) 555-0132" });
    expect(toEditable("+447400123456", "IN").country).toBe("GB");
    for (const stored of ["+919876543210", "+14155550132", "+447400123456", "+33612345678", "+61412345678"]) {
      const { country, text } = toEditable(stored);
      expect(ok(text, country).e164).toBe(stored);
    }
  });
});
