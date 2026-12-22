export type PhoneFieldProps = {
  country: string;
  onCountryChange: (iso: string) => void;
  value: string;
  onChangeText: (text: string) => void;
  /** Friendly message for an impossible number; the field shows it in red above the purpose line. */
  error?: string | null;
  onBlur?: () => void;
  onSubmit?: () => void;
  testID?: string;
  /** Focus the number box when the field appears (the sign-up step, not the Settings sheet). */
  autoFocus?: boolean;
};

/**
 * Optional mobile number with a country-code picker. Browser app only (PhoneField.web.tsx): the
 * native apps don't ask for a number, so this renders nothing there.
 */
export function PhoneField(_props: PhoneFieldProps) {
  return null;
}
