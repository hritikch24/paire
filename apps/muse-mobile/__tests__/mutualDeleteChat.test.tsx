import React from "react";
import renderer, { act } from "react-test-renderer";
import { ChatScreen } from "../src/screens/ChatScreen";
import type { ChatAccess } from "../src/services/chatAccessService";

const NOW = Date.now();
const lockedAccess = { enforced: true, unlimited: false, premiumUntil: null, legacyCutoff: null, legacyGraceUntil: null, enforceFrom: NOW - 1000, unlock: { priceInr: 49 } } as unknown as ChatAccess;
let mockAccess: ChatAccess | undefined;
let mockPolicy: { freeSender: boolean } | undefined;
let mockMatchExtra: Record<string, unknown> = {};
const baseMatch = { id: "her_him", active: true, kind: "pair", participants: ["her", "him"], profiles: { her: { displayName: "Her" }, him: { displayName: "Arjun" } }, unread: {}, lastReadAt: {}, sparks: {}, superLikedBy: [], createdAt: NOW - 86_400_000 * 30, firstMoveBy: null };
const mockMatch = () => ({ ...baseMatch, ...mockMatchExtra });

jest.mock("react-native", () => ({ Platform: { OS: "web" }, FlatList: "FlatList", Pressable: "Pressable" }));
jest.mock("react-native-keyboard-controller", () => ({ KeyboardAvoidingView: "KeyboardAvoidingView", useKeyboardState: () => false }));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock("tamagui", () => ({ Text: "Text", XStack: "XStack", YStack: "YStack" }));
jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), isFocused: () => true }),
  useRoute: () => ({ params: { matchId: "her_him", otherUid: "him", name: "Arjun" } }),
  useFocusEffect: () => undefined
}));
jest.mock("@tanstack/react-query", () => ({ useQuery: () => ({ data: undefined }) }));
jest.mock("../src/config/features", () => ({ features: { calls: false, notifications: false } }));
jest.mock("../src/services/dialog", () => ({ Alert: { alert: jest.fn() } }));
jest.mock("../src/components/ActionSheet", () => ({ ActionSheet: "ActionSheet" }));
jest.mock("../src/components/AiSuggestions", () => ({ AiSuggestions: "AiSuggestions" }));
jest.mock("../src/components/Avatar", () => ({ AvatarPair: "AvatarPair" }));
jest.mock("../src/components/ChatAccessCard", () => ({ ChatAccessCard: "ChatAccessCard" }));
jest.mock("../src/components/Icon", () => ({ Icon: "Icon" }));
jest.mock("../src/components/IconButton", () => ({ IconButton: "IconButton" }));
jest.mock("../src/components/MuseInput", () => ({ MuseInput: "MuseInput" }));
jest.mock("../src/components/MuseButton", () => ({ SecondaryButton: "SecondaryButton" }));
jest.mock("../src/components/States", () => ({ LoadingView: "LoadingView" }));
jest.mock("../src/components/Toast", () => ({ showToast: jest.fn() }));
jest.mock("../src/components/MutualDeleteSheet", () => ({ MutualDeleteSheet: "MutualDeleteSheet" }));
jest.mock("../src/services/accountService", () => ({ answerMutualDelete: jest.fn() }));
jest.mock("../src/hooks/useChatAccess", () => ({ useChatAccess: () => ({ data: mockAccess, refetch: jest.fn() }) }));
jest.mock("../src/hooks/useSendPolicy", () => ({ useSendPolicy: () => ({ data: mockPolicy }) }));
jest.mock("../src/hooks/useMemberProfile", () => ({ useMemberProfile: () => ({ data: undefined }) }));
jest.mock("../src/hooks/usePresence", () => ({ usePresence: () => ({ statusOf: () => undefined }) }));
jest.mock("../src/services/aiService", () => ({ fetchOpeners: jest.fn() }));
jest.mock("../src/services/chatService", () => ({ loadOlderMessages: jest.fn(), MAX_MESSAGE_LENGTH: 1000, sendChatMessage: jest.fn(), subscribeToLatestMessages: () => () => undefined, subscribeToSafetyWarnings: () => () => undefined }));
jest.mock("../src/services/duoService", () => ({ leaveChat: jest.fn() }));
jest.mock("../src/services/matchService", () => ({
  chatTitle: () => "Arjun", markMatchRead: jest.fn(), otherParticipant: () => "him", otherParticipants: () => ["him"], otherSide: () => ["him"], partnerIn: () => undefined,
  subscribeToMatch: (_id: string, onMatch: (match: unknown) => void) => { onMatch(mockMatch()); return () => undefined; },
  unmatch: jest.fn(), waitingForFirstMove: () => null
}));
jest.mock("../src/services/notificationService", () => ({ setActiveChat: jest.fn() }));
jest.mock("../src/services/safetyService", () => ({ blockUser: jest.fn() }));
jest.mock("../src/store/authStore", () => ({ useAuthStore: (select: (state: unknown) => unknown) => select({ user: { uid: "her" } }) }));

const ofType = (tree: renderer.ReactTestRenderer, name: string) => tree.root.findAll((node) => (node.type as unknown) === name);
const mount = async () => {
  let tree!: renderer.ReactTestRenderer;
  await act(async () => { tree = renderer.create(<ChatScreen />); });
  return tree;
};
const send = (tree: renderer.ReactTestRenderer) => tree.root.findByProps({ testID: "chat-send" });
afterEach(() => { mockAccess = undefined; mockPolicy = undefined; mockMatchExtra = {}; });


const future = () => Date.now() + 3_600_000;
const request = (requestedBy: string, extra: Record<string, unknown> = {}) => ({ mutualDelete: { status: "pending", requestedBy, requestedAt: Date.now(), expiresAt: future(), ...extra } });
const menuLabels = (tree: renderer.ReactTestRenderer) => (ofType(tree, "ActionSheet")[0].props.options as { label: string }[]).map((option) => option.label);

test("delete together: with nothing open, the chat menu offers it and no banner shows", async () => {
  const tree = await mount();
  expect(menuLabels(tree)).toContain("Delete both accounts together");
  expect(tree.root.findAllByProps({ testID: "mutual-delete-banner" })).toHaveLength(0);
});

test("delete together: when I asked, I see who we're waiting for and can withdraw, and the menu stops offering a second ask", async () => {
  mockMatchExtra = request("her");
  const tree = await mount();
  expect(tree.root.findByProps({ testID: "mutual-delete-withdraw" })).toBeTruthy();
  expect(tree.root.findAllByProps({ testID: "mutual-delete-review" })).toHaveLength(0);
  expect(menuLabels(tree)).not.toContain("Delete both accounts together");
});

test("delete together: when they asked, I can review it, and nothing offers to delete without my say-so", async () => {
  mockMatchExtra = request("him");
  const tree = await mount();
  expect(tree.root.findByProps({ testID: "mutual-delete-review" })).toBeTruthy();
  expect(tree.root.findAllByProps({ testID: "mutual-delete-withdraw" })).toHaveLength(0);
  expect(ofType(tree, "MutualDeleteSheet")).toHaveLength(0);
  await act(async () => { tree.root.findByProps({ testID: "mutual-delete-review" }).props.onPress(); });
  expect(ofType(tree, "MutualDeleteSheet")[0].props).toMatchObject({ mode: "answer", matchId: "her_him" });
});

test("delete together: a lapsed or declined request shows no banner", async () => {
  mockMatchExtra = request("him", { expiresAt: Date.now() - 1000 });
  let tree = await mount();
  expect(tree.root.findAllByProps({ testID: "mutual-delete-banner" })).toHaveLength(0);
  mockMatchExtra = request("him", { status: "declined" });
  tree = await mount();
  expect(tree.root.findAllByProps({ testID: "mutual-delete-banner" })).toHaveLength(0);
});
