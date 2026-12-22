import React from "react";
import renderer, { act } from "react-test-renderer";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrangerMeetScreen } from "../src/screens/StrangerMeetScreen";

const mockMeet = jest.fn();
const mockNavigate = jest.fn();
jest.mock("react-native", () => {
  const value = function (this: { v: number }, v: number) { this.v = v; };
  value.prototype.setValue = function () {};
  value.prototype.interpolate = function () { return 0; };
  return {
    Pressable: "Pressable",
    Image: "Image",
    Platform: { OS: "web" },
    Animated: { Value: value, View: "AnimatedView", timing: () => ({ start: () => {} }) },
    Easing: { out: () => () => 0, cubic: 0 }
  };
});
jest.mock("tamagui", () => ({ Text: "Text", XStack: "XStack", YStack: "YStack" }));
jest.mock("expo-linear-gradient", () => ({ LinearGradient: "LinearGradient" }));
jest.mock("../src/components/Icon", () => ({ Icon: () => null }));
jest.mock("../src/components/MuseButton", () => ({ PrimaryButton: "PrimaryButton", SecondaryButton: "SecondaryButton", GhostButton: "GhostButton" }));
jest.mock("../src/components/Screen", () => ({ Screen: ({ header, footer, children }: { header?: React.ReactNode; footer?: React.ReactNode; children?: React.ReactNode }) => <>{header}{children}{footer}</> }));
jest.mock("../src/components/ScreenHeader", () => ({ ScreenHeader: "ScreenHeader" }));
jest.mock("../src/components/Toast", () => ({ showToast: jest.fn() }));
jest.mock("../src/hooks/useReducedMotion", () => ({ useReducedMotion: () => true }));
jest.mock("../src/hooks/useWebScreenActive", () => ({ useWebScreenActive: () => true }));
jest.mock("../src/theme/useThemeColors", () => ({ useThemeColors: () => ({ gradient: ["#111", "#222", "#333"], glow: "#fff", primary: "#b83a5e", background: "#fff" }) }));
jest.mock("../src/store/authStore", () => ({
  useAuthStore: (select: (state: unknown) => unknown) => select({ user: { uid: "me" }, profile: { city: "Pune" } })
}));
jest.mock("../src/services/strangerMeetService", () => ({ strangerMeet: (...args: unknown[]) => mockMeet(...args) }));

const ist = (local: string) => Date.parse(`${local}+05:30`);
const inside = ist("2026-12-28T10:00:00");
const flush = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
const all = (tree: renderer.ReactTestRenderer, testID: string) => tree.root.findAllByProps({ testID });
// Every string a person could read on the screen.
const strings = (node: unknown, out: string[] = []): string[] => {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((child) => strings(child, out));
  else if (node && typeof node === "object" && "children" in node) strings((node as { children: unknown }).children, out);
  return out;
};
const textOf = (tree: renderer.ReactTestRenderer) => strings(tree.toJSON()).join(" ");
const mounted: renderer.ReactTestRenderer[] = [];

async function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  let tree!: renderer.ReactTestRenderer;
  await act(async () => {
    tree = renderer.create(
      <QueryClientProvider client={client}>
        <StrangerMeetScreen navigation={{ navigate: mockNavigate } as never} route={{ key: "k", name: "StrangerMeet" } as never} />
      </QueryClientProvider>
    );
  });
  await flush();
  mounted.push(tree);
  return tree;
}

beforeEach(() => {
  mockMeet.mockReset();
  mockNavigate.mockReset();
  jest.spyOn(Date, "now").mockReturnValue(inside);
});
afterEach(() => {
  while (mounted.length) { const tree = mounted.pop()!; act(() => tree.unmount()); }
  jest.restoreAllMocks();
});

test("three steps: pick plans, pick a city, then join and see the honest 'you're in' state", async () => {
  mockMeet.mockImplementation(async (action: string) => {
    if (action === "status") return { state: "off" };
    if (action === "join") return { state: "waiting", city: "Pune", picks: ["countdown", "party"] };
    return { state: "waiting", city: "Pune", picks: ["countdown", "party"] };
  });
  const tree = await mount();
  expect(all(tree, "meet-step-plan")).toHaveLength(1);
  expect(textOf(tree)).toContain("You're a few steps from your Paire.");
  expect(textOf(tree)).toContain("3 days to New Year's Eve");
  // The Continue button is disabled until a plan is picked.
  expect(all(tree, "meet-next")[0].props.disabled).toBe(true);
  act(() => all(tree, "meet-plan-countdown")[0].props.onPress());
  expect(all(tree, "meet-next")[0].props.disabled).toBe(false);
  expect(all(tree, "meet-party-note")).toHaveLength(0);
  act(() => all(tree, "meet-plan-party")[0].props.onPress());
  expect(all(tree, "meet-party-note")).toHaveLength(1);
  expect(textOf(tree)).toContain("doesn't check any party or host");
  act(() => all(tree, "meet-next")[0].props.onPress());
  expect(all(tree, "meet-step-city")).toHaveLength(1);
  expect(textOf(tree)).toContain("We save your city and plans until 2 January");
  // Pune is the member's profile city, so it starts selected and Join is ready.
  expect(all(tree, "meet-city-pune")[0].props["aria-pressed"]).toBe(true);
  expect(all(tree, "meet-join")[0].props.disabled).toBe(false);
  await act(async () => { all(tree, "meet-join")[0].props.onPress(); });
  await flush();
  expect(mockMeet).toHaveBeenCalledWith("join", { ticket: undefined, city: "Pune", picks: ["countdown", "party"] });
  expect(all(tree, "meet-waiting")).toHaveLength(1);
  expect(textOf(tree)).toContain("No one in your city has picked the same plan yet.");
  expect(textOf(tree)).toContain("Midnight countdown · Party or get-together");
  // Edit and Leave are both there, and safety is always on screen.
  expect(all(tree, "meet-edit")).toHaveLength(1);
  expect(all(tree, "meet-leave")).toHaveLength(1);
  expect(all(tree, "meet-safety")).toHaveLength(1);
  expect(textOf(tree)).toContain("Paire doesn't host events, book tables or check venues");
});

test("a pick over three is refused with a hint, and the city can be changed", async () => {
  mockMeet.mockResolvedValue({ state: "off" });
  const tree = await mount();
  for (const id of ["countdown", "dinner", "lights"]) act(() => all(tree, `meet-plan-${id}`)[0].props.onPress());
  act(() => all(tree, "meet-plan-party")[0].props.onPress());
  expect(all(tree, "meet-plan-party")[0].props["aria-pressed"]).toBe(false);
  expect(textOf(tree)).toContain("You can pick up to 3. Tap one to remove it first.");
  act(() => all(tree, "meet-next")[0].props.onPress());
  act(() => all(tree, "meet-city-mumbai")[0].props.onPress());
  expect(all(tree, "meet-city-mumbai")[0].props["aria-pressed"]).toBe(true);
  expect(all(tree, "meet-city-pune")[0].props["aria-pressed"]).toBe(false);
});

test("an existing plan opens straight on step 3; Edit goes back to step 1 with the saved plans; Leave clears it", async () => {
  mockMeet.mockImplementation(async (action: string) => {
    if (action === "leave") return { state: "off" };
    return { state: "waiting", city: "Kochi", picks: ["dinner"] };
  });
  const tree = await mount();
  expect(all(tree, "meet-waiting")).toHaveLength(1);
  act(() => all(tree, "meet-edit")[0].props.onPress());
  expect(all(tree, "meet-step-plan")).toHaveLength(1);
  expect(all(tree, "meet-plan-dinner")[0].props["aria-pressed"]).toBe(true);
  expect(all(tree, "meet-edit-cancel")).toHaveLength(1);
  act(() => all(tree, "meet-edit-cancel")[0].props.onPress());
  await act(async () => { all(tree, "meet-leave")[0].props.onPress(); });
  await flush();
  expect(mockMeet).toHaveBeenCalledWith("leave", { ticket: undefined });
  expect(all(tree, "meet-step-plan")).toHaveLength(1);
  expect(all(tree, "meet-plan-dinner")[0].props["aria-pressed"]).toBe(false);
});

test("an introduction shows only the shared plans and waits for the member's own yes", async () => {
  mockMeet.mockImplementation(async (action: string) => {
    if (action === "continue") return { state: "intro", accepted: true, ticket: "t1", city: "Pune", shared: ["lights"], profile: { uid: "them", displayName: "Asha", age: 28, photoUrls: [] } };
    return { state: "intro", accepted: false, ticket: "t1", city: "Pune", shared: ["lights"], profile: { uid: "them", displayName: "Asha", age: 28, bio: "Chai and walks.", photoUrls: [] } };
  });
  const tree = await mount();
  expect(all(tree, "meet-intro")).toHaveLength(1);
  expect(textOf(tree)).toContain("Asha");
  expect(textOf(tree)).toContain("Lights walk or market");
  await act(async () => { all(tree, "meet-connect")[0].props.onPress(); });
  await flush();
  expect(mockMeet).toHaveBeenCalledWith("continue", { ticket: "t1" });
  expect(textOf(tree)).toContain("You chose to connect. They can decide in their own time.");
  expect(all(tree, "meet-pass")).toHaveLength(1);
});

test("a server error is shown in plain words and nothing claims the member is in", async () => {
  mockMeet.mockImplementation(async (action: string) => {
    if (action === "join") throw new Error("Stranger Meet: New Year edition isn't open right now.");
    return { state: "off" };
  });
  const tree = await mount();
  act(() => all(tree, "meet-plan-dinner")[0].props.onPress());
  act(() => all(tree, "meet-next")[0].props.onPress());
  await act(async () => { all(tree, "meet-join")[0].props.onPress(); });
  await flush();
  expect(all(tree, "meet-waiting")).toHaveLength(0);
  expect(all(tree, "meet-step-city")).toHaveLength(1);
  expect(all(tree, "meet-message")).toHaveLength(1);
});

test("outside 20 Dec to 2 Jan the screen is an honest closed page and never calls the server", async () => {
  jest.spyOn(Date, "now").mockReturnValue(ist("2027-01-03T00:00:00"));
  const tree = await mount();
  expect(all(tree, "meet-closed")).toHaveLength(1);
  expect(textOf(tree)).toContain("The New Year edition has ended.");
  expect(mockMeet).not.toHaveBeenCalled();
});
