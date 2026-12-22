import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Platform, Pressable } from "react-native";
import { Text, XStack, YStack } from "tamagui";
import { STRANGER_MEET, countdownLabel, strangerMeetOpen } from "../data/strangerMeet";
import { useThemeColors } from "../theme/useThemeColors";
import { Icon } from "./Icon";

const KEY = `paire.strangerMeetCard.${STRANGER_MEET.id}`;
const closedInThisBrowser = (): boolean => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
};

type Props = {
  /** "compact" is one row for Discover; "hero" is the larger welcome-screen card. */
  variant?: "compact" | "hero";
  onOpen: () => void;
  /** Compact only: lets the member close the card in this browser. */
  closable?: boolean;
};

/**
 * The date-gated "Stranger Meet: New Year edition" entry (browser app, 20 Dec 2026 to 2 Jan 2027 IST).
 * It describes the feature in one honest line and shows a calendar countdown to New Year's Eve; no
 * counts, no promises of company. Renders nothing outside the window or on the native apps.
 */
export function StrangerMeetCard({ variant = "compact", onOpen, closable }: Props) {
  const colors = useThemeColors();
  const [closed, setClosed] = useState(() => Boolean(closable) && Platform.OS === "web" && closedInThisBrowser());
  if (Platform.OS !== "web" || !strangerMeetOpen() || closed) return null;
  const close = () => {
    setClosed(true);
    try { localStorage.setItem(KEY, "1"); } catch { /* closed for this visit only */ }
  };
  const hero = variant === "hero";
  const label = "Stranger Meet, New Year edition. Pick a New Year plan and your city, and meet someone who picked the same.";
  return (
    <XStack testID={hero ? "stranger-meet-hero" : "stranger-meet-card"} alignItems="stretch" gap="$1">
      <Pressable
        testID="stranger-meet-open"
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onOpen}
        style={({ pressed }) => ({ flex: 1, transform: [{ scale: pressed ? 0.985 : 1 }], opacity: pressed ? 0.94 : 1 })}
      >
        <LinearGradient
          colors={[colors.gradient[0], colors.gradient[1], colors.gradient[2]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: hero ? 28 : 22, padding: hero ? 22 : 14, overflow: "hidden" }}
        >
          {hero ? (
            <YStack gap="$3">
              <XStack alignItems="center" justifyContent="space-between" gap="$2">
                <Text color="rgba(255,255,255,0.88)" fontSize={11} lineHeight={16} fontWeight="700" letterSpacing={1.6}>
                  NEW YEAR EDITION
                </Text>
                <Text fontSize={26} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">🎆</Text>
              </XStack>
              <Text color="white" fontSize={30} lineHeight={36} fontWeight="700" accessibilityRole="header">
                Stranger Meet
              </Text>
              <Text color="rgba(255,255,255,0.92)" fontSize="$4" lineHeight={24}>
                Pick your New Year plan and your city. If someone near you picked the same, you each choose whether to connect.
              </Text>
              <XStack alignItems="center" gap="$2" flexWrap="wrap">
                <XStack backgroundColor="rgba(255,255,255,0.18)" borderRadius={999} paddingHorizontal="$3" paddingVertical={6}>
                  <Text color="white" fontSize="$2" fontWeight="600">{countdownLabel()}</Text>
                </XStack>
                <XStack backgroundColor="rgba(255,255,255,0.18)" borderRadius={999} paddingHorizontal="$3" paddingVertical={6}>
                  <Text color="white" fontSize="$2" fontWeight="600">18+ · Free</Text>
                </XStack>
              </XStack>
              <XStack alignSelf="flex-start" alignItems="center" gap="$2" backgroundColor="white" borderRadius={999} paddingHorizontal="$4" minHeight={48}>
                <Text color={colors.primary} fontSize="$3" fontWeight="700">Pick my plan</Text>
                <Icon name="arrow-forward" size={18} color={colors.primary} />
              </XStack>
            </YStack>
          ) : (
            <XStack alignItems="center" gap="$3" minHeight={52}>
              <YStack width={44} height={44} borderRadius={14} backgroundColor="rgba(255,255,255,0.2)" alignItems="center" justifyContent="center">
                <Text fontSize={22} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">🎆</Text>
              </YStack>
              <YStack flex={1} gap={2} minWidth={0}>
                <Text color="white" fontSize="$4" fontWeight="700">Stranger Meet · New Year</Text>
                <Text color="rgba(255,255,255,0.9)" fontSize="$2" numberOfLines={2}>
                  Pick a plan and your city. {countdownLabel()}.
                </Text>
              </YStack>
              <Icon name="chevron-forward" size={20} color="white" />
            </XStack>
          )}
        </LinearGradient>
      </Pressable>
      {closable && !hero ? (
        <Pressable
          testID="stranger-meet-close"
          accessibilityRole="button"
          accessibilityLabel="Close Stranger Meet"
          onPress={close}
          style={{ width: 44, alignItems: "center", justifyContent: "center" }}
        >
          <Icon name="close" size={18} color="textMuted" />
        </Pressable>
      ) : null}
    </XStack>
  );
}
