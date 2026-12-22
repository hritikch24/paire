import { useState } from "react";
import { DEFAULT_PHONE_COUNTRY, parsePhone, toEditable, type PhoneParse } from "../utils/phone";

/**
 * State for the optional mobile number field: the picked country, the typed text, and the checked
 * result. An impossible number is only called out after the member leaves the field (or tries to
 * save), so nobody is told off halfway through typing.
 */
export function usePhoneForm(stored?: string | null, defaultCountry: string = DEFAULT_PHONE_COUNTRY) {
  const initial = stored ? toEditable(stored, defaultCountry) : { country: defaultCountry, text: "" };
  const [country, setCountry] = useState(initial.country);
  const [text, setText] = useState(initial.text);
  const [shown, setShown] = useState(false);

  const result: PhoneParse = parsePhone(text, country);
  const empty = text.trim() === "";
  return {
    country,
    text,
    setCountry,
    setText: (value: string) => { setText(value); setShown(false); },
    /** Reset to a stored number (or empty) when a sheet reopens. */
    reset: (value?: string | null) => {
      const next = value ? toEditable(value, defaultCountry) : { country: defaultCountry, text: "" };
      setCountry(next.country);
      setText(next.text);
      setShown(false);
    },
    empty,
    /** The normalised number, or null while the field is empty or impossible. */
    e164: result.ok ? result.e164 : null,
    countryIso: result.ok ? result.country : country,
    error: !empty && !result.ok && shown ? result.message : null,
    /** Call on blur and before saving. Returns whether the number is usable (an empty field is fine: it means skip). */
    check: () => { setShown(true); return empty || result.ok; }
  };
}
