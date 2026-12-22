import { Platform } from "react-native";

/**
 * Shared polish tokens for the browser app (docs/design-system.md → "Polish layer").
 *
 * Everything here is web-only: `onWeb()` returns its props in the browser and nothing on iOS or
 * Android, so native screens look and behave exactly as before (CLAUDE.md: web only).
 */
export const isWeb = Platform.OS === "web";

/** `props` in the browser app, an empty object on native. Spread it onto a component. */
export function onWeb<T extends object>(props: T): T | Record<string, never> {
  return Platform.OS === "web" ? props : {};
}

/**
 * Radius scale. Controls (buttons, chips, pills) are fully round; cards use `$5` (24); inner tiles and
 * banners use `$4` (20). Off-scale values (18, 22, 11, 14) already in the app are left alone until each
 * screen is next touched; new and polished surfaces use these.
 */
export const RADIUS = { control: 999, card: "$5", tile: "$4" } as const;

/**
 * Elevation, as CSS box-shadow for the browser app. Two steps only: a resting card and a raised
 * (pressed-into-view or floating) surface. Dark mode relies on `$border` for definition, where a black
 * shadow would not show anyway.
 */
export const ELEVATION = {
  card: "0 1px 2px rgba(31,26,36,0.06), 0 10px 24px -14px rgba(31,26,36,0.22)",
  raised: "0 2px 4px rgba(31,26,36,0.08), 0 16px 32px -16px rgba(31,26,36,0.32)"
} as const;

/**
 * Interaction timing. Under 200 ms, ease-out, and only on compositor-friendly or small paint properties
 * (transform, opacity, colour). Honours prefers-reduced-motion in `webMotion`.
 */
export const MOTION = {
  press: "transform 120ms ease-out, background-color 120ms ease-out, border-color 120ms ease-out, opacity 120ms ease-out, box-shadow 120ms ease-out"
} as const;

/** A visible keyboard focus ring on the brand colour, for buttons and other pressables (web only). */
export const FOCUS_RING = { outlineColor: "$primary", outlineWidth: 2, outlineStyle: "solid", outlineOffset: 2 } as const;

/** Focus state for text fields: the border takes the brand (or error) colour and a soft halo shows around it. */
export function fieldFocusStyle(error?: boolean) {
  return error
    ? ({ borderColor: "$error", borderWidth: 1, outlineColor: "$error", outlineWidth: 2, outlineStyle: "solid", outlineOffset: 1 } as const)
    : ({ borderColor: "$primary", borderWidth: 1, outlineColor: "$primarySoft", outlineWidth: 3, outlineStyle: "solid", outlineOffset: 0 } as const);
}

/** Inline style with the press transition, turned off for people who prefer reduced motion. */
export function webMotionStyle(): { transition?: string } {
  if (Platform.OS !== "web") return {};
  const reduce = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduce ? {} : { transition: MOTION.press };
}

/** Browser CSS that balances short headings so they do not leave a lone word on the last line. */
export const balanceStyle = { textWrap: "balance" } as const;

type StyleLike = object | null | undefined | false | readonly StyleLike[];
/**
 * One flat style object from nested style values. The browser's DOM rejects style arrays (Tamagui hands them
 * to the element as is), so polish merges into a plain object instead of passing `[a, b]`.
 */
export function mergeStyle(...styles: StyleLike[]): Record<string, unknown> {
  const flat: Record<string, unknown> = {};
  for (const style of styles) {
    if (!style) continue;
    Object.assign(flat, Array.isArray(style) ? mergeStyle(...(style as StyleLike[])) : style);
  }
  return flat;
}
