import { useState, type CSSProperties } from "react";
import { Text, YStack, useTheme } from "tamagui";
import { legal } from "../config/legal";
import { noteActivity } from "../services/activity";
import { PHONE_COUNTRIES, PHONE_PURPOSE, dialLabel, phoneCountry } from "../utils/phone";
import type { PhoneFieldProps } from "./PhoneField";
export type { PhoneFieldProps } from "./PhoneField";

/**
 * One input with a country-code picker. A real <input type="tel"> and <select>, so phones show the
 * number pad and the system picker, and the browser can autofill. Both use a 16px font: smaller text
 * makes iPhones zoom in on focus.
 */
export function PhoneField({ country, onCountryChange, value, onChangeText, error, onBlur, onSubmit, testID = "phone", autoFocus }: PhoneFieldProps) {
  const theme = useTheme();
  const [focus, setFocus] = useState<"select" | "input" | null>(null);
  const selected = phoneCountry(country) ?? PHONE_COUNTRIES[0];
  const border = (active: boolean): string => (error ? theme.error?.val : active ? theme.primary?.val : theme.border?.val) as string;
  const box = (active: boolean): CSSProperties => ({
    boxSizing: "border-box",
    height: 54,
    border: `${active ? 1.5 : 1}px solid ${border(active)}`,
    borderRadius: 12,
    background: theme.backgroundStrong?.val,
    color: theme.text?.val,
    fontFamily: "inherit",
    fontSize: 16,
    // A soft ring on focus (not a colour change alone), eased so it doesn't snap.
    boxShadow: active && !error ? `0 0 0 4px ${theme.primarySoft?.val}` : "none",
    transition: "border-color 140ms ease, box-shadow 140ms ease"
  });
  return (
    <YStack gap="$1">
      <label htmlFor={`${testID}-number`} style={{ fontWeight: 600, fontSize: 14, color: theme.text?.val, fontFamily: "inherit" }}>
        Mobile number <span style={{ fontWeight: 400, color: theme.textMuted?.val }}>(optional)</span>
      </label>
      <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
        <div style={{ ...box(focus === "select"), position: "relative", flex: "0 0 104px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px" }}>
          <span aria-hidden="true" style={{ whiteSpace: "nowrap" }}>
            {selected.iso} +{selected.dial}
          </span>
          <span aria-hidden="true" style={{ color: theme.textMuted?.val, fontSize: 12 }}>▾</span>
          <select
            data-testid={`${testID}-country`}
            aria-label="Country code"
            value={selected.iso}
            onChange={(event) => { noteActivity(); onCountryChange(event.target.value); }}
            onFocus={() => setFocus("select")}
            onBlur={() => setFocus(null)}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer", fontSize: 16, border: 0 }}
          >
            {PHONE_COUNTRIES.map((entry) => (
              <option key={entry.iso} value={entry.iso}>
                {dialLabel(entry)}
              </option>
            ))}
          </select>
        </div>
        <input
          id={`${testID}-number`}
          data-testid={`${testID}-number`}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          name="phone"
          enterKeyHint="done"
          autoFocus={autoFocus}
          placeholder={selected.example ?? "Mobile number"}
          maxLength={24}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${testID}-note`}
          onChange={(event) => { noteActivity(); onChangeText(event.target.value); }}
          onFocus={() => setFocus("input")}
          onBlur={() => { setFocus(null); onBlur?.(); }}
          onKeyDown={(event) => { if (event.key === "Enter") onSubmit?.(); }}
          style={{ ...box(focus === "input"), flex: "1 1 0", minWidth: 0, padding: "0 14px", outline: "none" }}
        />
      </div>
      <div id={`${testID}-note`}>
        {error ? (
          <div style={{ marginBottom: 4 }}>
            <Text testID={`${testID}-error`} accessibilityRole="alert" color="$error" fontSize="$2">
              {error}
            </Text>
          </div>
        ) : null}
        <div>
          <Text testID={`${testID}-purpose`} color="$textMuted" fontSize="$1">
            {PHONE_PURPOSE}
          </Text>
        </div>
      </div>
      <p data-testid={`${testID}-consent`} style={{ margin: 0, fontSize: 12, lineHeight: "16px", color: theme.textMuted?.val }}>
        By saving a number you agree that Paire stores it as described in our{" "}
        <a href={legal.privacyUrl} target="_blank" rel="noreferrer" style={{ color: theme.primary?.val, fontWeight: 700 }}>
          Privacy Policy
        </a>
        .
      </p>
    </YStack>
  );
}
