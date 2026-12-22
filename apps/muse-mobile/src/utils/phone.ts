/**
 * Optional mobile number: parsing, validation and E.164 normalisation. No SMS is ever sent and a
 * number is never verified, so this only rules out numbers that cannot exist. Pure TypeScript
 * with no dependencies; the shape check in firestore.rules (`+` and 7 to 15 digits) is the
 * server-side backstop.
 */

/** Shown under every mobile number field. Honest about what the number is for (see privacy page). */
export const PHONE_PURPOSE =
  "Optional. We'll only use it to help you recover your account and for security alerts. Never shown to other members.";

/** What the member can rely on, shown on the sign-up step. Each line is true of the code: nothing texts the number or sends a code, and nothing reads it for matching. */
export const PHONE_ASSURANCES: ReadonlyArray<{ icon: "lock-closed-outline" | "chatbubble-outline" | "options-outline"; title: string; text: string }> = [
  { icon: "lock-closed-outline", title: "Private to you", text: "Never on your profile and never shown to other members." },
  { icon: "chatbubble-outline", title: "No code, no texts", text: "We don't send a verification code or text messages to this number." },
  { icon: "options-outline", title: "Yours to change", text: "Add, change or remove it any time in Settings." }
];

export type PhoneCountry = {
  iso: string;
  name: string;
  /** Country calling code without the "+". */
  dial: string;
  /** National number (no trunk prefix, no country code) that is valid here. Other countries use the length range. */
  pattern?: RegExp;
  /** Friendly example shown in the error, in national form. */
  example?: string;
  /** Numbers are dialled with a leading 0 inside the country (dropped for E.164). */
  trunkZero?: boolean;
};

const generic = (iso: string, name: string, dial: string, trunkZero = true): PhoneCountry => ({ iso, name, dial, trunkZero });

/** Countries in the picker. Markets first (India for Paire; US, UK, Canada, France for the sister app). */
export const PHONE_COUNTRIES: readonly PhoneCountry[] = [
  { iso: "IN", name: "India", dial: "91", pattern: /^[6-9]\d{9}$/, example: "98765 43210", trunkZero: true },
  { iso: "US", name: "United States", dial: "1", pattern: /^[2-9]\d{2}[2-9]\d{6}$/, example: "(415) 555-0132" },
  { iso: "GB", name: "United Kingdom", dial: "44", pattern: /^7[1-57-9]\d{8}$/, example: "07400 123456", trunkZero: true },
  { iso: "CA", name: "Canada", dial: "1", pattern: /^[2-9]\d{2}[2-9]\d{6}$/, example: "(604) 555-0132" },
  { iso: "FR", name: "France", dial: "33", pattern: /^[67]\d{8}$/, example: "06 12 34 56 78", trunkZero: true },
  generic("AU", "Australia", "61"),
  generic("AT", "Austria", "43"),
  generic("BH", "Bahrain", "973", false),
  generic("BD", "Bangladesh", "880"),
  generic("BE", "Belgium", "32"),
  generic("BR", "Brazil", "55"),
  generic("CN", "China", "86"),
  generic("DK", "Denmark", "45", false),
  generic("EG", "Egypt", "20"),
  generic("FI", "Finland", "358"),
  generic("DE", "Germany", "49"),
  generic("HK", "Hong Kong", "852", false),
  generic("ID", "Indonesia", "62"),
  generic("IE", "Ireland", "353"),
  generic("IL", "Israel", "972"),
  generic("IT", "Italy", "39", false),
  generic("JP", "Japan", "81"),
  generic("KE", "Kenya", "254"),
  generic("KW", "Kuwait", "965", false),
  generic("MY", "Malaysia", "60"),
  generic("MX", "Mexico", "52", false),
  generic("NP", "Nepal", "977"),
  generic("NL", "Netherlands", "31"),
  generic("NZ", "New Zealand", "64"),
  generic("NG", "Nigeria", "234"),
  generic("NO", "Norway", "47", false),
  generic("OM", "Oman", "968", false),
  generic("PK", "Pakistan", "92"),
  generic("PH", "Philippines", "63"),
  generic("PL", "Poland", "48", false),
  generic("PT", "Portugal", "351", false),
  generic("QA", "Qatar", "974", false),
  generic("SA", "Saudi Arabia", "966"),
  generic("SG", "Singapore", "65", false),
  generic("ZA", "South Africa", "27"),
  generic("KR", "South Korea", "82"),
  generic("ES", "Spain", "34", false),
  generic("LK", "Sri Lanka", "94"),
  generic("SE", "Sweden", "46"),
  generic("CH", "Switzerland", "41"),
  generic("TH", "Thailand", "66"),
  generic("TR", "Türkiye", "90"),
  generic("AE", "United Arab Emirates", "971")
];

/** Country code for numbers whose calling code isn't in the list but are well-formed E.164. */
export const OTHER_COUNTRY = "ZZ";

/** Who is the member? Paire is India; the sister app picks its own market. */
const MARKET_COUNTRY: Record<string, string> = { paire: "IN", amoetta: "US" };
export const DEFAULT_PHONE_COUNTRY = MARKET_COUNTRY.paire;

/** The picker's starting country for a market ("paire" → India); unknown markets fall back to India. */
export function phoneCountryForMarket(market: string): string {
  return MARKET_COUNTRY[market.toLowerCase()] ?? DEFAULT_PHONE_COUNTRY;
}

const BY_ISO = new Map(PHONE_COUNTRIES.map((country) => [country.iso, country]));
const DIAL_CODES = new Set(PHONE_COUNTRIES.map((country) => country.dial));

export function phoneCountry(iso: string): PhoneCountry | undefined {
  return BY_ISO.get(iso.toUpperCase());
}

/** `+91` style label for the picker. */
export function dialLabel(country: PhoneCountry): string {
  return `${country.name} (+${country.dial})`;
}

export type PhoneParse =
  | { ok: true; e164: string; country: string; national: string }
  | { ok: false; reason: "empty" | "characters" | "invalid"; message: string };

const BAD_CHARACTERS = /[^\d\s()+\-.]/;

const fail = (reason: "empty" | "characters" | "invalid", message: string): PhoneParse => ({ ok: false, reason, message });

function invalidMessage(country: PhoneCountry): string {
  if (country.iso === "IN") return "Enter a 10-digit Indian mobile number, like 98765 43210.";
  return country.example
    ? `That doesn't look like a ${country.name} mobile number. Try it like ${country.example}.`
    : `That doesn't look like a ${country.name} mobile number.`;
}

/** Longest known calling code at the start of `digits`, preferring the picked country's code. */
function countryFromDigits(digits: string, preferred: PhoneCountry): { country: PhoneCountry | null; dial: string } | null {
  if (digits.startsWith(preferred.dial)) return { country: preferred, dial: preferred.dial };
  for (const length of [3, 2, 1]) {
    const dial = digits.slice(0, length);
    if (DIAL_CODES.has(dial)) {
      return { country: PHONE_COUNTRIES.find((country) => country.dial === dial) ?? null, dial };
    }
  }
  return null;
}

function allSame(digits: string): boolean {
  return digits.length > 1 && /^(\d)\1+$/.test(digits);
}

/**
 * Turns what a member typed into E.164. `countryIso` is the picker's country; a number typed with
 * "+" or "00" and its own country code wins over the picker. Spaces, dashes, dots and brackets are
 * ignored, and a leading trunk 0 (07400 …) or NANP 1 is dropped.
 */
export function parsePhone(input: string, countryIso: string = DEFAULT_PHONE_COUNTRY): PhoneParse {
  const picked = phoneCountry(countryIso) ?? (phoneCountry(DEFAULT_PHONE_COUNTRY) as PhoneCountry);
  const raw = input.trim();
  if (!raw) return fail("empty", "Enter a mobile number, or skip this.");
  if (BAD_CHARACTERS.test(raw)) return fail("characters", "Use digits only. Spaces and dashes are fine.");
  if (raw.indexOf("+") > 0 || raw.lastIndexOf("+") > 0) return fail("characters", "Put the + only at the very start.");

  let digits = raw.replace(/\D/g, "");
  const international = raw.startsWith("+") || raw.startsWith("00");
  let country: PhoneCountry | null = picked;
  let dial = picked.dial;
  if (international) {
    if (raw.startsWith("00")) digits = digits.slice(2);
    const found = countryFromDigits(digits, picked);
    if (!found) {
      // A calling code we don't list: accept a well-formed E.164 number as it is.
      if (/^[1-9]\d{7,14}$/.test(digits) && !allSame(digits)) {
        return { ok: true, e164: `+${digits}`, country: OTHER_COUNTRY, national: digits };
      }
      return fail("invalid", "That country code isn't one we recognise. Pick the country from the list.");
    }
    country = found.country;
    dial = found.dial;
    digits = digits.slice(dial.length);
  }

  const chosen = country ?? picked;
  let national = digits;
  if (dial === "1" && national.length === 11 && national.startsWith("1")) national = national.slice(1);
  else if (chosen.trunkZero && national.startsWith("0")) national = national.slice(1);

  const fits = (value: string) =>
    !allSame(value) && (chosen.pattern ? chosen.pattern.test(value) : value.length >= 6 && value.length <= 15 - dial.length);
  // "91 98765 43210" without the +: the country code typed as part of the number.
  if (!international && !fits(national) && national.startsWith(dial) && fits(national.slice(dial.length))) {
    national = national.slice(dial.length);
  }
  if (!fits(national)) return fail("invalid", invalidMessage(chosen));
  return { ok: true, e164: `+${dial}${national}`, country: chosen.iso, national };
}

/** True for a stored value: `+`, a non-zero first digit, 7 to 15 digits (matches the rules). */
export function isE164(value: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(value);
}

/** Calling code of a stored E.164 number, when it's one we list. */
function splitE164(e164: string): { dial: string; national: string } | null {
  if (!isE164(e164)) return null;
  const digits = e164.slice(1);
  for (const length of [3, 2, 1]) {
    const dial = digits.slice(0, length);
    if (DIAL_CODES.has(dial)) return { dial, national: digits.slice(length) };
  }
  return null;
}

function groupNational(dial: string, national: string): string {
  if (dial === "91" && national.length === 10) return `${national.slice(0, 5)} ${national.slice(5)}`;
  if (dial === "1" && national.length === 10) return `(${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6)}`;
  if (dial === "44" && national.length === 10) return `${national.slice(0, 4)} ${national.slice(4)}`;
  if (dial === "33" && national.length === 9) return `${national[0]} ${national.slice(1).replace(/(\d{2})(?=\d)/g, "$1 ")}`;
  return national;
}

/** `+91 98765 43210` for the member's own screen. */
export function formatPhone(e164: string): string {
  const parts = splitE164(e164);
  return parts ? `+${parts.dial} ${groupNational(parts.dial, parts.national)}` : e164;
}

/** `+91 ••••• ••210`: for rows that show the number at a glance, and for anything that might be logged. */
export function maskPhone(e164: string): string {
  const parts = splitE164(e164);
  if (!parts) return isE164(e164) ? `+${"•".repeat(e164.length - 4)}${e164.slice(-3)}` : "•••";
  const visible = parts.national.slice(-3);
  return `+${parts.dial} ${"•".repeat(Math.max(parts.national.length - 3, 0))}${visible}`;
}

/** Splits a stored number into the picker's country and the national digits to edit. */
export function toEditable(e164: string, fallbackCountry: string = DEFAULT_PHONE_COUNTRY): { country: string; text: string } {
  const parts = splitE164(e164);
  if (!parts) return { country: fallbackCountry, text: e164 };
  const preferred = phoneCountry(fallbackCountry);
  const country = preferred?.dial === parts.dial ? preferred : PHONE_COUNTRIES.find((entry) => entry.dial === parts.dial);
  return { country: country?.iso ?? fallbackCountry, text: groupNational(parts.dial, parts.national) };
}
