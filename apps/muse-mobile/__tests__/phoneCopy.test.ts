declare const require: (name: string) => any;
declare const __dirname: string;
const { readFileSync } = require("fs");
const { join } = require("path");
import { PHONE_ASSURANCES, PHONE_PURPOSE } from "../src/utils/phone";

const read = (file: string): string => readFileSync(join(__dirname, "..", file), "utf8");

/**
 * The number is stored, never verified, and nothing texts it (owner: "ask for the number, don't send
 * an OTP"). So no mobile-number copy may say or imply a code, a text or a verified number, except to
 * say plainly that none is sent.
 */
describe("mobile number copy stays honest", () => {
  const FORBIDDEN = /\bOTP\b|one-time|\bSMS\b|\bverified\b|we['’]ll (send|text)|we (will )?(send|text) you|check your (phone|messages)|enter the code|confirm (your|the) number/i;
  const ALLOWED = "We don't send a verification code or text messages to this number.";

  it("the purpose line and assurances never promise a code, a text or verification", () => {
    const strings = [PHONE_PURPOSE, ...PHONE_ASSURANCES.flatMap((item) => [item.title, item.text.replace(ALLOWED, "")])];
    for (const text of strings) expect(text).not.toMatch(FORBIDDEN);
    expect(PHONE_ASSURANCES.map((item) => item.text)).toContain(ALLOWED);
  });

  it("the sign-up step, field and settings sheet carry no such words in their user-facing text", () => {
    for (const file of [
      "src/screens/onboarding/PhoneScreen.tsx",
      "src/components/PhoneField.web.tsx",
      "src/components/PhoneNumberSheet.tsx"
    ]) {
      const quoted = (read(file).match(/"[^"\n]{12,}"|>[^<>{}\n]{12,}</g) ?? []).map((text: string) => text.replace(ALLOWED, ""));
      for (const text of quoted) expect(`${file}: ${text}`).not.toMatch(FORBIDDEN);
    }
  });

  it("never claims a number is verified in what it stores", () => {
    expect(read("src/services/phoneService.ts")).toContain("verified: false");
    expect(read("src/services/phoneService.ts")).not.toContain("verified: true");
  });
});
