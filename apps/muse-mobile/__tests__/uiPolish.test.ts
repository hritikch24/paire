/**
 * The polish layer (src/theme/ui.ts) is browser-only: on iOS and Android every helper returns nothing, so
 * native screens are unchanged. These tests load the module under both platforms.
 */
type Ui = typeof import("../src/theme/ui");

function load(os: "ios" | "android" | "web", reducedMotion = false): Ui {
  let ui!: Ui;
  jest.isolateModules(() => {
    jest.doMock("react-native", () => ({ Platform: { OS: os } }));
    (globalThis as { window?: unknown }).window = os === "web" ? { matchMedia: () => ({ matches: reducedMotion }) } : undefined;
    ui = require("../src/theme/ui");
  });
  return ui;
}

afterEach(() => {
  jest.dontMock("react-native");
  delete (globalThis as { window?: unknown }).window;
});

describe("onWeb", () => {
  test("returns the props in the browser", () => {
    expect(load("web").onWeb({ minHeight: 40 })).toEqual({ minHeight: 40 });
    expect(load("web").isWeb).toBe(true);
  });

  test.each(["ios", "android"] as const)("returns nothing on %s, so native styles are untouched", (os) => {
    const ui = load(os);
    expect(ui.onWeb({ minHeight: 40, hoverStyle: { opacity: 1 } })).toEqual({});
    expect(ui.isWeb).toBe(false);
    expect(ui.webMotionStyle()).toEqual({});
  });
});

describe("motion", () => {
  test("the browser gets a short ease-out transition on transform, colour and opacity", () => {
    const style = load("web").webMotionStyle();
    expect(style.transition).toMatch(/transform 120ms ease-out/);
    expect(style.transition).not.toMatch(/\b(width|height|top|left|margin|padding)\b/);
  });

  test("no transition for people who prefer reduced motion", () => {
    expect(load("web", true).webMotionStyle()).toEqual({});
  });

  test("every duration in MOTION is 200 ms or less", () => {
    const { MOTION } = load("web");
    for (const [, ms] of [...MOTION.press.matchAll(/(\d+)ms/g)]) expect(Number(ms)).toBeLessThanOrEqual(200);
  });
});

describe("focus", () => {
  test("keyboard focus is a visible 2 px ring on the brand colour", () => {
    const { FOCUS_RING } = load("web");
    expect(FOCUS_RING).toMatchObject({ outlineColor: "$primary", outlineWidth: 2, outlineStyle: "solid" });
  });

  test("a focused field keeps its error colour and never thickens its border (no layout shift)", () => {
    const { fieldFocusStyle } = load("web");
    expect(fieldFocusStyle(false)).toMatchObject({ borderColor: "$primary", borderWidth: 1 });
    expect(fieldFocusStyle(true)).toMatchObject({ borderColor: "$error", borderWidth: 1 });
  });
});

describe("radius scale", () => {
  test("controls are round, cards and tiles use tokens", () => {
    expect(load("web").RADIUS).toEqual({ control: 999, card: "$5", tile: "$4" });
  });
});

describe("mergeStyle", () => {
  test("flattens nested style values into one plain object (the DOM rejects style arrays)", () => {
    const { mergeStyle } = load("web");
    expect(mergeStyle({ transition: "x" }, undefined, [{ color: "red" }, [{ opacity: 1 }]], false, null)).toEqual({ transition: "x", color: "red", opacity: 1 });
    expect(Array.isArray(mergeStyle([{ a: 1 }]))).toBe(false);
  });

  test("a caller's own style wins over the polish", () => {
    expect(load("web").mergeStyle({ transition: "polish" }, { transition: "mine" })).toEqual({ transition: "mine" });
  });
});

declare const __dirname: string;

describe("polished components", () => {
  const fs = require("fs") as { readFileSync: (path: string, enc: string) => string };
  const read = (name: string) => fs.readFileSync(`${__dirname}/../src/components/${name}.tsx`, "utf8");

  test.each(["MuseButton", "MuseInput", "Chip", "States", "OnboardingLayout", "FestiveBanner"])("%s never passes a style array to the DOM", (name) => {
    expect(read(name)).not.toMatch(/style:\s*\[(?!\s*\])/);
  });

  test("browser-only behaviour goes through onWeb, so native renders as before", () => {
    for (const name of ["MuseButton", "MuseInput", "Chip", "States", "OnboardingLayout"]) expect(read(name)).toMatch(/onWeb\(/);
  });
});
