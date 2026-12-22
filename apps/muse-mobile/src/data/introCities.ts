/**
 * The cities members can pick for Metro circles, Paire Weekend and Stranger Meet. Keep in step with
 * CITIES in firebase/functions/src/introductions.ts (a client test reads that file).
 */
export const INTRO_CITIES = [
  "Delhi NCR",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Kochi",
  "Jaipur",
  "Lucknow",
  "Ahmedabad",
  "Nagpur"
] as const;
export type IntroCity = (typeof INTRO_CITIES)[number];

/** The member's own profile city, when it is one of the introduction cities (case-insensitive). */
export function homeIntroCity(profileCity: string | undefined | null): IntroCity | undefined {
  const wanted = profileCity?.trim().toLowerCase();
  return wanted ? INTRO_CITIES.find((city) => city.toLowerCase() === wanted) : undefined;
}
