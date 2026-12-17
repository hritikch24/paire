import { useState } from "react";
import { Platform, Pressable } from "react-native";
import { Text, XStack, YStack } from "tamagui";
import { FESTIVE_SEASON, festivePhase } from "../data/festive";
import { Icon } from "./Icon";

const KEY = `paire.festiveBanner.${FESTIVE_SEASON.id}`;
const closedInThisBrowser = (): boolean => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
};

/**
 * A slim, closable Christmas / New Year note on Discover (browser app, 20 Dec – 2 Jan IST).
 * It only invites the member to add their holiday plan; no offers, prices or claims.
 */
export function FestiveBanner({ answered, onAddPlan }: { answered: boolean; onAddPlan: () => void }) {
  const [closed, setClosed] = useState(() => Platform.OS === "web" && closedInThisBrowser());
  const phase = Platform.OS === "web" ? festivePhase() : null;
  if (!phase || answered || closed) return null;
  const close = () => {
    setClosed(true);
    try { localStorage.setItem(KEY, "1"); } catch { /* closed for this visit only */ }
  };
  return (
    <XStack testID="festive-banner" marginHorizontal="$4" marginBottom="$3" paddingVertical="$2" paddingLeft="$3" paddingRight="$1" borderRadius={20} backgroundColor="$primarySoft" alignItems="center" gap="$2">
      <Text fontSize={22}>{phase === "christmas" ? "🎄" : "✨"}</Text>
      <YStack flex={1} gap={2}>
        <Text fontSize="$3" fontWeight="700">{phase === "christmas" ? "Christmas on Paire" : "New Year on Paire"}</Text>
        <Text fontSize="$2" color="$textMuted">
          {phase === "christmas" ? "Add your holiday plan to your profile, from cake and coffee to a lights walk." : "Going out or staying in for New Year's Eve? Add it to your profile."}
        </Text>
      </YStack>
      <Pressable testID="festive-banner-add" accessibilityRole="button" onPress={onAddPlan} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: "center" }}>
        <Text fontSize="$2" fontWeight="700" color="$primary">Add my plan</Text>
      </Pressable>
      <Pressable testID="festive-banner-close" accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
        <Icon name="close" size={18} color="textMuted" />
      </Pressable>
    </XStack>
  );
}
