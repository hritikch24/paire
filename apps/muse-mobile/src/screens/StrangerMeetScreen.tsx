import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Animated, Easing, Image, Pressable } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Text, XStack, YStack } from "tamagui";
import { Icon } from "../components/Icon";
import { GhostButton, PrimaryButton, SecondaryButton } from "../components/MuseButton";
import { Screen } from "../components/Screen";
import { ScreenHeader } from "../components/ScreenHeader";
import { showToast } from "../components/Toast";
import { INTRO_CITIES, homeIntroCity } from "../data/introCities";
import {
  MAX_NEWYEAR_PICKS,
  NEWYEAR_PICKS,
  NEWYEAR_PLANS,
  PARTY_SAFETY_NOTE,
  STRANGER_MEET_DATA_LINE,
  STRANGER_MEET_NOTE,
  STRANGER_MEET_SAFETY,
  countdownLabel,
  knownNewYearPicks,
  meetStep,
  newYearLabels,
  strangerMeetLink,
  strangerMeetOpen,
  toggleNewYearPick,
  type MeetStep,
  type NewYearPick
} from "../data/strangerMeet";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useWebScreenActive } from "../hooks/useWebScreenActive";
import type { AppStackParamList } from "../navigation/types";
import { friendlyError } from "../services/errors";
import { strangerMeet, type StrangerMeetAction, type StrangerMeetState } from "../services/strangerMeetService";
import { useAuthStore } from "../store/authStore";
import { useThemeColors } from "../theme/useThemeColors";

type Props = NativeStackScreenProps<AppStackParamList, "StrangerMeet">;

const STEPS: Array<{ id: MeetStep; label: string }> = [
  { id: 1, label: "Plan" },
  { id: 2, label: "City" },
  { id: 3, label: "You're in" }
];

/** Fades and lifts its content in when `trigger` changes (skipped for people who prefer reduced motion). */
function FadeSlide({ trigger, children }: { trigger: unknown; children: ReactNode }) {
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { progress.setValue(1); return; }
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [progress, reduced, trigger]);
  return (
    <Animated.View style={{ opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

function StepBar({ step }: { step: MeetStep }) {
  return (
    <XStack gap="$2" accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of 3`} accessibilityValue={{ min: 1, max: 3, now: step }} testID="meet-steps">
      {STEPS.map((item) => {
        const done = item.id < step;
        const current = item.id === step;
        return (
          <YStack key={item.id} flex={1} gap={6}>
            <YStack height={5} borderRadius={3} backgroundColor={done || current ? "$primary" : "$border"} opacity={current ? 1 : done ? 0.55 : 1} />
            <XStack alignItems="center" gap={4}>
              {done ? <Icon name="checkmark" size={12} color="primary" /> : null}
              <Text fontSize={12} lineHeight={16} fontWeight={current ? "700" : "500"} color={current ? "$text" : "$textMuted"}>{item.label}</Text>
            </XStack>
          </YStack>
        );
      })}
    </XStack>
  );
}

function PlanTile({ id, selected, disabled, onPress }: { id: NewYearPick; selected: boolean; disabled?: boolean; onPress: () => void }) {
  const plan = NEWYEAR_PLANS[id];
  return (
    <Pressable
      testID={`meet-plan-${id}`}
      accessibilityRole="button"
      accessibilityLabel={`${plan.label}. ${plan.blurb}`}
      aria-pressed={selected}
      aria-disabled={Boolean(disabled)}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ flexBasis: "46%", flexGrow: 1, minWidth: 150, transform: [{ scale: pressed ? 0.975 : 1 }] })}
    >
      <YStack
        minHeight={136}
        padding="$4"
        gap="$2"
        borderRadius={22}
        borderWidth={selected ? 2 : 1}
        borderColor={selected ? "$primary" : "$border"}
        backgroundColor={selected ? "$primarySoft" : "$backgroundStrong"}
      >
        <XStack justifyContent="space-between" alignItems="flex-start">
          <Text fontSize={32} lineHeight={38}>{plan.emoji}</Text>
          <YStack width={26} height={26} borderRadius={13} alignItems="center" justifyContent="center" backgroundColor={selected ? "$primary" : "transparent"} borderWidth={selected ? 0 : 1.5} borderColor="$border">
            {selected ? <Icon name="checkmark" size={16} color="primaryForeground" /> : null}
          </YStack>
        </XStack>
        <Text fontSize="$4" fontWeight="700">{plan.label}</Text>
        <Text fontSize="$2" lineHeight={19} color="$textMuted">{plan.blurb}</Text>
      </YStack>
    </Pressable>
  );
}

function SafetyCard({ onSafety }: { onSafety: () => void }) {
  return (
    <YStack testID="meet-safety" gap="$2" padding="$4" borderRadius={20} backgroundColor="$backgroundSoft">
      <XStack alignItems="center" gap="$2">
        <Icon name="shield-checkmark-outline" size={20} color="primary" />
        <Text fontWeight="700" fontSize="$3" accessibilityRole="header">Meet safely</Text>
      </XStack>
      {STRANGER_MEET_SAFETY.map((line) => (
        <XStack key={line} gap="$2" alignItems="flex-start">
          <Text color="$primary" fontSize="$2" lineHeight={20}>•</Text>
          <Text flex={1} color="$textMuted" fontSize="$2" lineHeight={20}>{line}</Text>
        </XStack>
      ))}
      <Pressable accessibilityRole="button" onPress={onSafety} style={{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }}>
        <Text color="$primary" fontWeight="700" fontSize="$2">Open the Safety Centre</Text>
      </Pressable>
    </YStack>
  );
}

export function StrangerMeetScreen({ navigation }: Props) {
  const uid = useAuthStore((state) => state.user?.uid);
  const profileCity = useAuthStore((state) => state.profile?.city);
  const active = useWebScreenActive();
  const colors = useThemeColors();
  const open = strangerMeetOpen();
  const [picks, setPicks] = useState<NewYearPick[]>([]);
  const [city, setCity] = useState<string | null>(() => homeIntroCity(profileCity) ?? null);
  const [wanted, setWanted] = useState<MeetStep>(1);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");
  const [message, setMessage] = useState("");
  const client = useQueryClient();
  const key = ["stranger-meet", uid];

  const query = useQuery({
    queryKey: key,
    enabled: Boolean(uid && active && open) && !busy,
    retry: false,
    // An action's own answer is fresh: don't ask the server again the moment the buttons re-enable.
    staleTime: 30_000,
    queryFn: async () => {
      const current = await strangerMeet("status");
      return current.state === "waiting" ? strangerMeet("check") : current;
    },
    refetchInterval: (q) => (active && !busy && ["waiting", "intro"].includes(q.state.data?.state ?? "") ? 120_000 : false)
  });
  const data: StrangerMeetState | undefined = query.data;
  const step = meetStep(data?.state, editing, wanted);

  async function act(action: StrangerMeetAction, extra: Parameters<typeof strangerMeet>[1] = {}) {
    setBusy(true);
    setMessage("");
    try {
      await client.cancelQueries({ queryKey: key });
      let next = await strangerMeet(action, { ticket: data?.ticket, ...extra });
      if (action === "join") { setEditing(false); setWanted(3); }
      if ((action === "join" || action === "pass") && next.state === "waiting") next = await strangerMeet("check");
      if (action === "leave") { setPicks([]); setWanted(1); setEditing(false); }
      client.setQueryData(key, next);
    } catch (error) {
      setMessage(friendlyError(error, "That didn't work. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  function togglePlan(id: NewYearPick) {
    const next = toggleNewYearPick(picks, id);
    setPicks(next.picks);
    setHint(next.full ? `You can pick up to ${MAX_NEWYEAR_PICKS}. Tap one to remove it first.` : "");
  }

  function startEdit() {
    setPicks(knownNewYearPicks(data?.picks));
    if (data?.city) setCity(data.city);
    setWanted(1);
    setEditing(true);
  }

  async function share() {
    const url = strangerMeetLink(window.location.origin, "app-share");
    try {
      if (navigator.share) await navigator.share({ title: "Stranger Meet · New Year on Paire", text: "Pick a New Year plan and your city on Paire. For adults 18+.", url });
      else { await navigator.clipboard.writeText(url); showToast("Link copied.", "success"); }
    } catch (error) {
      if ((error as { name?: string }).name !== "AbortError") showToast("Couldn't share the link. Try again.", "error");
    }
  }

  const header = <ScreenHeader title="Stranger Meet" back="back" />;
  if (!open) {
    return (
      <Screen scroll header={header}>
        <YStack testID="meet-closed" padding="$4" gap="$3" alignItems="flex-start">
          <Text fontSize={28} lineHeight={34} fontWeight="700" accessibilityRole="header">The New Year edition has ended.</Text>
          <Text color="$textMuted" fontSize="$4" lineHeight={24}>Stranger Meet ran from 20 December to 2 January. Any plans have been cleared. Discover is still here whenever you want to meet someone.</Text>
          <PrimaryButton onPress={() => navigation.navigate("Tabs", { screen: "Discover" })}>Back to Discover</PrimaryButton>
        </YStack>
      </Screen>
    );
  }

  const planPicks = picks;
  const joinLabel = !planPicks.length ? "Pick a plan first" : !city ? "Pick your city" : editing ? "Update my plans" : "Join Stranger Meet";
  const footer =
    step === 1 ? (
      <YStack gap="$2">
        <Text accessibilityLiveRegion="polite" fontSize="$2" color="$textMuted" textAlign="center">
          {hint || (planPicks.length ? `${planPicks.length} of ${MAX_NEWYEAR_PICKS} picked` : `Pick up to ${MAX_NEWYEAR_PICKS}`)}
        </Text>
        <PrimaryButton testID="meet-next" disabled={!planPicks.length} onPress={() => setWanted(2)}>Continue</PrimaryButton>
        {editing ? <GhostButton testID="meet-edit-cancel" onPress={() => { setEditing(false); setWanted(3); }}>Keep my plans</GhostButton> : null}
      </YStack>
    ) : step === 2 ? (
      <YStack gap="$2">
        <PrimaryButton testID="meet-join" loading={busy} disabled={!planPicks.length || !city} onPress={() => void act("join", { city: city ?? undefined, picks: planPicks })}>
          {joinLabel}
        </PrimaryButton>
        <GhostButton testID="meet-back" disabled={busy} onPress={() => setWanted(1)}>Back</GhostButton>
      </YStack>
    ) : undefined;

  return (
    <Screen scroll header={header} footer={footer}>
      <YStack gap="$5" paddingBottom="$4" width="100%" maxWidth={620} alignSelf="center">
        <LinearGradient
          colors={[colors.gradient[0], colors.gradient[1], colors.gradient[2]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 28, padding: 22 }}
        >
          <YStack gap="$2">
            <XStack alignItems="center" justifyContent="space-between" gap="$2">
              <Text color="rgba(255,255,255,0.88)" fontSize={11} lineHeight={16} fontWeight="700" letterSpacing={1.6}>NEW YEAR EDITION · 18+</Text>
              <Text fontSize={24} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">🎆</Text>
            </XStack>
            <Text testID="meet-title" color="white" fontSize={30} lineHeight={36} fontWeight="700" accessibilityRole="header">
              You're a few steps from your Paire.
            </Text>
            <Text color="rgba(255,255,255,0.92)" fontSize="$3" lineHeight={22}>
              Pick your plan and your city. If someone in your city picked the same, you each choose whether to connect.
            </Text>
            <XStack alignSelf="flex-start" backgroundColor="rgba(255,255,255,0.18)" borderRadius={999} paddingHorizontal="$3" paddingVertical={6} marginTop="$1">
              <Text testID="meet-countdown" color="white" fontSize="$2" fontWeight="600">{countdownLabel()}</Text>
            </XStack>
          </YStack>
        </LinearGradient>

        <StepBar step={step} />

        {query.isLoading ? (
          <YStack testID="meet-loading" gap="$2" accessibilityLiveRegion="polite">
            <YStack height={22} width="60%" borderRadius={8} backgroundColor="$backgroundSoft" />
            <YStack height={136} borderRadius={22} backgroundColor="$backgroundSoft" />
            <Text fontSize="$2" color="$textMuted">Checking your plan…</Text>
          </YStack>
        ) : query.isError ? (
          <YStack gap="$2" testID="meet-error">
            <Text fontWeight="700">We couldn't load Stranger Meet.</Text>
            <Text color="$textMuted">{friendlyError(query.error, "Check your connection and try again.")}</Text>
            <SecondaryButton onPress={() => void query.refetch()}>Try again</SecondaryButton>
          </YStack>
        ) : step === 1 ? (
          <FadeSlide trigger={step}>
            <YStack gap="$3" testID="meet-step-plan">
              <YStack gap={4}>
                <Text fontSize={22} lineHeight={28} fontWeight="700" accessibilityRole="header">What's your New Year plan?</Text>
                <Text color="$textMuted" fontSize="$3" lineHeight={22}>Pick up to {MAX_NEWYEAR_PICKS}. You're only introduced to someone who picked at least one of the same.</Text>
              </YStack>
              <XStack flexWrap="wrap" gap="$3">
                {NEWYEAR_PICKS.map((id) => (
                  <PlanTile key={id} id={id} selected={planPicks.includes(id)} disabled={busy} onPress={() => togglePlan(id)} />
                ))}
              </XStack>
              {planPicks.includes("party") ? (
                <XStack testID="meet-party-note" gap="$2" padding="$3" borderRadius={16} backgroundColor="$warningSoft" alignItems="flex-start">
                  <Icon name="alert-circle-outline" size={18} color="warning" />
                  <Text flex={1} fontSize="$2" lineHeight={20}>{PARTY_SAFETY_NOTE}</Text>
                </XStack>
              ) : null}
            </YStack>
          </FadeSlide>
        ) : step === 2 ? (
          <FadeSlide trigger={step}>
            <YStack gap="$3" testID="meet-step-city">
              <YStack gap={4}>
                <Text fontSize={22} lineHeight={28} fontWeight="700" accessibilityRole="header">Which city?</Text>
                <Text color="$textMuted" fontSize="$3" lineHeight={22}>You're only introduced to people in the same city.</Text>
              </YStack>
              <XStack flexWrap="wrap" gap="$2">
                {INTRO_CITIES.map((name) => {
                  const selected = city === name;
                  return (
                    <Pressable
                      key={name}
                      testID={`meet-city-${name.replace(/\s+/g, "-").toLowerCase()}`}
                      accessibilityRole="button"
                      accessibilityLabel={name}
                      aria-pressed={selected}
                      onPress={() => setCity(selected ? null : name)}
                      style={({ pressed }) => ({ flexBasis: "30%", flexGrow: 1, minWidth: 104, transform: [{ scale: pressed ? 0.97 : 1 }] })}
                    >
                      <YStack minHeight={52} paddingHorizontal="$3" borderRadius={16} alignItems="center" justifyContent="center" borderWidth={selected ? 2 : 1} borderColor={selected ? "$primary" : "$border"} backgroundColor={selected ? "$primarySoft" : "$backgroundStrong"}>
                        <Text fontSize="$3" fontWeight={selected ? "700" : "500"} color={selected ? "$primary" : "$text"} textAlign="center">{name}</Text>
                      </YStack>
                    </Pressable>
                  );
                })}
              </XStack>
              <XStack gap="$2" flexWrap="wrap" alignItems="center">
                {planPicks.map((id) => (
                  <XStack key={id} gap={6} alignItems="center" paddingHorizontal="$3" paddingVertical={6} borderRadius={999} backgroundColor="$backgroundSoft">
                    <Text fontSize="$2">{NEWYEAR_PLANS[id].emoji}</Text>
                    <Text fontSize="$2" fontWeight="600">{NEWYEAR_PLANS[id].label}</Text>
                  </XStack>
                ))}
              </XStack>
              <Text color="$textMuted" fontSize="$2" lineHeight={20} testID="meet-data-line">{STRANGER_MEET_DATA_LINE}</Text>
            </YStack>
          </FadeSlide>
        ) : (
          <FadeSlide trigger={`${step}-${data?.state}`}>
            <YStack gap="$3" testID="meet-step-in">
              {data?.state === "intro" && data.profile ? (
                <YStack testID="meet-intro" gap="$3" padding="$4" borderRadius={24} borderWidth={1} borderColor="$border" backgroundColor="$backgroundStrong">
                  <XStack alignItems="center" gap="$2">
                    <YStack width={28} height={28} borderRadius={14} backgroundColor="$primarySoft" alignItems="center" justifyContent="center"><Icon name="sparkles" size={16} color="primary" /></YStack>
                    <Text fontWeight="700" color="$primary">Someone picked the same as you</Text>
                  </XStack>
                  {data.profile.photoUrls[0] ? (
                    <Image source={{ uri: data.profile.photoUrls[0] }} accessibilityLabel={`${data.profile.displayName} profile photo`} style={{ height: 220, width: "100%", borderRadius: 16 }} resizeMode="cover" />
                  ) : null}
                  <Text fontSize="$7" fontWeight="700">{data.profile.displayName}, {data.profile.age}</Text>
                  <Text color="$primary" fontWeight="600">You're both up for · {newYearLabels(data.shared).join(" · ")}{data.city ? ` · ${data.city}` : ""}</Text>
                  {data.profile.bio ? <Text lineHeight={22}>{data.profile.bio}</Text> : null}
                  {data.accepted ? (
                    <Text accessibilityLiveRegion="polite">You chose to connect. They can decide in their own time.</Text>
                  ) : (
                    <PrimaryButton testID="meet-connect" loading={busy} onPress={() => void act("continue")}>I'd like to connect</PrimaryButton>
                  )}
                  <SecondaryButton testID="meet-pass" disabled={busy} onPress={() => void act("pass")}>Pass on this introduction</SecondaryButton>
                  <Pressable accessibilityRole="button" style={{ minHeight: 44, justifyContent: "center" }} onPress={() => data.profile && navigation.navigate("Report", { targetUid: data.profile.uid, name: data.profile.displayName })}>
                    <Text color="$textMuted">Report profile</Text>
                  </Pressable>
                </YStack>
              ) : data?.state === "matched" && data.matchId ? (
                <YStack testID="meet-matched" gap="$3" padding="$4" borderRadius={24} backgroundColor="$primarySoft">
                  <Text fontSize="$7" fontWeight="700" accessibilityRole="header">You both chose to connect.</Text>
                  <Text color="$textMuted" lineHeight={22}>Say hello. Whether and where you meet is up to the two of you. Sending messages follows Paire's usual rules (Plus or Unlimited Chat).</Text>
                  <PrimaryButton onPress={() => navigation.navigate("Chat", { matchId: data.matchId! })}>Open your match</PrimaryButton>
                  <SecondaryButton disabled={busy} onPress={() => void act("check")}>Find another introduction</SecondaryButton>
                </YStack>
              ) : (
                <YStack testID="meet-waiting" gap="$3" padding="$4" borderRadius={24} backgroundColor="$primarySoft">
                  <XStack alignItems="center" gap="$3">
                    <YStack width={44} height={44} borderRadius={22} backgroundColor="$primary" alignItems="center" justifyContent="center"><Icon name="checkmark" size={26} color="primaryForeground" /></YStack>
                    <YStack flex={1}>
                      <Text fontSize="$6" fontWeight="700" accessibilityRole="header">You're in{data?.city ? `, ${data.city}` : ""}.</Text>
                      <Text color="$textMuted" fontSize="$2">{newYearLabels(data?.picks).join(" · ")}</Text>
                    </YStack>
                  </XStack>
                  <Text accessibilityLiveRegion="polite" lineHeight={22}>
                    No one in your city has picked the same plan yet. An introduction shows up here when someone does. This page checks again while it's open, and you can come back any time until 2 January.
                  </Text>
                </YStack>
              )}

              <XStack gap="$2" flexWrap="wrap">
                {data?.state === "waiting" ? (
                  <SecondaryButton testID="meet-edit" disabled={busy} onPress={startEdit}>Edit my plans</SecondaryButton>
                ) : null}
                <SecondaryButton testID="meet-share" disabled={busy} onPress={() => void share()} leftIcon={<Icon name="share-outline" size={18} />}>Share Stranger Meet</SecondaryButton>
              </XStack>
              <GhostButton testID="meet-leave" disabled={busy} onPress={() => void act("leave")}>Leave Stranger Meet</GhostButton>
            </YStack>
          </FadeSlide>
        )}

        {message ? <Text testID="meet-message" accessibilityLiveRegion="polite" color="$error">{message}</Text> : null}
        <SafetyCard onSafety={() => navigation.navigate("SafetyCenter")} />
        <Text testID="meet-note" color="$textMuted" fontSize="$2" lineHeight={20}>{STRANGER_MEET_NOTE}</Text>
      </YStack>
    </Screen>
  );
}
