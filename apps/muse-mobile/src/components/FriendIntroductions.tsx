import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image, Pressable } from 'react-native';
import { Text, XStack, YStack } from 'tamagui';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../navigation/types';
import type { DiscoverProfile } from '../types/models';
import { callFunction } from '../services/firebase';
import { useAuthStore } from '../store/authStore';
import { useMatchesStore } from '../store/matchesStore';
import { useDuo } from '../hooks/useDuo';
import { useWebScreenActive } from '../hooks/useWebScreenActive';
import { FRIEND_INTRO_NOTE, introCandidates, pickTwo } from '../data/friendIntros';
import { PrimaryButton, SecondaryButton } from './MuseButton';
import { Icon } from './Icon';

type Navigation = NativeStackNavigationProp<AppStackParamList>;
type Received = { id: string; by: string; profile: DiscoverProfile; shared: string[]; accepted: boolean };
type ListResult = { received: Received[]; off: boolean };

const keyFor = (uid: string | undefined) => ['friend-intros', uid];
const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Please try again.');

/** Introductions waiting for you; shared by the Matches row and the full screen. */
function useFriendIntros(staleTime: number) {
  const uid = useAuthStore((s) => s.user?.uid);
  const active = useWebScreenActive();
  return useQuery({
    queryKey: keyFor(uid),
    enabled: Boolean(uid && active),
    staleTime,
    retry: false,
    queryFn: () => callFunction<ListResult>('friendIntroduction', { action: 'list' })
  });
}

/** Entry point on the Matches screen. */
export function FriendIntroRow({ navigation }: { navigation: Navigation }) {
  const waiting = (useFriendIntros(5 * 60_000).data?.received ?? []).filter((r) => !r.accepted).length;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        waiting ? `Friend introductions, ${waiting} waiting for you` : 'Friend introductions: introduce two people you know'
      }
      testID="friend-intro-row"
      onPress={() => navigation.navigate('ExploreDiscovery', { mode: 'friends' })}
      style={{ minHeight: 56, marginHorizontal: 16 }}
    >
      <XStack
        alignItems="center"
        gap="$3"
        padding="$3"
        borderRadius={18}
        borderWidth={1}
        borderColor={waiting ? '$primary' : '$border'}
        backgroundColor={waiting ? '$primarySoft' : '$backgroundStrong'}
      >
        <Icon name="people-outline" size={22} color="primary" />
        <YStack flex={1} alignItems="flex-start">
          <Text fontWeight="700" textAlign="left">
            Friend introductions
          </Text>
          <Text color="$textMuted" fontSize="$2" textAlign="left">
            {waiting
              ? `${waiting} ${waiting === 1 ? 'introduction is' : 'introductions are'} waiting for you`
              : 'Think two people you know would get on? Introduce them.'}
          </Text>
        </YStack>
        <Icon name="chevron-forward" size={18} color="textMuted" />
      </XStack>
    </Pressable>
  );
}

export function FriendIntroductions({ navigation }: { navigation: Navigation }) {
  const uid = useAuthStore((s) => s.user?.uid) ?? '';
  const client = useQueryClient();
  const query = useFriendIntros(30_000);
  const { matches } = useMatchesStore();
  const duo = useDuo();
  const candidates = introCandidates(matches, uid, duo.duo, duo.partnerUid);
  const [picked, setPicked] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [matched, setMatched] = useState<{ id: string; name: string } | null>(null);
  const nameOf = (id: string) => candidates.find((c) => c.uid === id)?.name ?? 'them';
  const received = query.data?.received ?? [];
  const off = query.data?.off === true;

  async function run(task: () => Promise<string>) {
    setBusy(true);
    setMessage('');
    try {
      setMessage(await task());
    } catch (e) {
      setMessage(errorText(e));
    } finally {
      setBusy(false);
      await client.invalidateQueries({ queryKey: keyFor(uid) });
    }
  }
  const answer = (intro: Received, yes: boolean) =>
    run(async () => {
      const result = await callFunction<{ state: string; matchId?: string }>('friendIntroduction', {
        action: 'answer',
        id: intro.id,
        yes
      });
      if (result.state === 'matched' && result.matchId) {
        setMatched({ id: result.matchId, name: intro.profile.displayName });
        return `You and ${intro.profile.displayName} both said yes.`;
      }
      if (!yes) return 'Done. We won’t tell anyone you said no.';
      // A yes that is still waiting shows on the card itself.
      return result.state === 'waiting' ? '' : 'This introduction is no longer available.';
    });
  const send = () =>
    run(async () => {
      const [a, b] = picked;
      const result = await callFunction<{ left: number }>('friendIntroduction', { action: 'create', a, b });
      setPicked([]);
      setConfirming(false);
      return `Sent. We’ve let ${nameOf(a)} and ${nameOf(b)} know. You won’t be told what they decide. ${
        result.left === 1 ? '1 introduction' : `${result.left} introductions`
      } left today.`;
    });
  const setOff = (value: boolean) =>
    run(async () => {
      await callFunction('friendIntroduction', { action: 'settings', off: value });
      return value ? 'Friend introductions to you are off.' : 'Friend introductions to you are on.';
    });

  const shown = showAll ? candidates : candidates.slice(0, 12);
  return (
    <YStack gap="$4">
      {matched ? (
        <PrimaryButton onPress={() => navigation.navigate('Chat', { matchId: matched.id })}>
          {`You both said yes · Open your match with ${matched.name}`}
        </PrimaryButton>
      ) : null}
      {received.map((intro) => (
        <YStack
          key={intro.id}
          testID="friend-intro-card"
          backgroundColor="$backgroundStrong"
          borderRadius={24}
          borderColor="$border"
          borderWidth={1}
          padding="$4"
          gap="$3"
        >
          <Text color="$primary" fontWeight="700">
            {intro.by} thinks you two would get on
          </Text>
          {intro.profile.photoUrls?.[0] ? (
            <Image
              source={{ uri: intro.profile.photoUrls[0] }}
              accessibilityLabel={intro.profile.displayName + ' profile photo'}
              style={{ height: 190, width: '100%', borderRadius: 14 }}
              resizeMode="cover"
            />
          ) : null}
          <Text fontSize="$7" fontWeight="700">
            {intro.profile.displayName}, {intro.profile.age}
          </Text>
          {intro.shared.length ? <Text color="$textMuted">Shared vibes · {intro.shared.join(' · ')}</Text> : null}
          {intro.profile.bio ? <Text>{intro.profile.bio}</Text> : null}
          {intro.accepted ? (
            <Text accessibilityLiveRegion="polite">You said yes. They can decide in their own time.</Text>
          ) : (
            <PrimaryButton disabled={busy} onPress={() => void answer(intro, true)}>
              I'd like to connect
            </PrimaryButton>
          )}
          <SecondaryButton disabled={busy} onPress={() => void answer(intro, false)}>
            No thanks
          </SecondaryButton>
          <Pressable
            accessibilityRole="button"
            style={{ minHeight: 44, justifyContent: 'center' }}
            onPress={() =>
              navigation.navigate('Report', { targetUid: intro.profile.uid, name: intro.profile.displayName })
            }
          >
            <Text color="$textMuted">Report profile</Text>
          </Pressable>
        </YStack>
      ))}
      {query.isLoading ? <Text color="$textMuted">Checking for introductions…</Text> : null}
      {query.isError ? (
        <Text color="$textMuted">Couldn't check for introductions. {errorText(query.error)}</Text>
      ) : null}

      <YStack gap="$2">
        <Text fontWeight="700" fontSize="$6" accessibilityRole="header">
          Introduce two people you know
        </Text>
        <Text color="$textMuted">
          Pick two of your matches, or your Duo partner and a match. Each sees the other's profile and that the idea
          came from you. Nothing happens unless both say yes, and you won't be told what they decide.
        </Text>
      </YStack>
      {candidates.length < 2 ? (
        <Text color="$textMuted" testID="friend-intro-none">
          You need at least two matches, or a match and a Duo partner, to introduce people.
        </Text>
      ) : (
        <YStack gap="$2" testID="friend-intro-picker">
          {shown.map((person) => {
            const on = picked.includes(person.uid);
            return (
              <Pressable
                key={person.uid}
                accessibilityRole="button"
                aria-pressed={on}
                accessibilityLabel={person.name + (person.duo ? ', your Duo partner' : '')}
                testID={'friend-intro-pick-' + person.uid}
                disabled={busy}
                onPress={() => {
                  setPicked(pickTwo(picked, person.uid));
                  setConfirming(false);
                }}
                style={{ minHeight: 52 }}
              >
                <XStack
                  alignItems="center"
                  gap="$3"
                  padding="$2"
                  borderRadius={16}
                  borderWidth={1}
                  borderColor={on ? '$primary' : '$border'}
                  backgroundColor={on ? '$primarySoft' : '$backgroundStrong'}
                >
                  {person.photoUrl ? (
                    <Image source={{ uri: person.photoUrl }} style={{ width: 36, height: 36, borderRadius: 18 }} />
                  ) : (
                    <YStack width={36} height={36} borderRadius={18} backgroundColor="$primarySoft" alignItems="center" justifyContent="center">
                      <Text color="$primary" fontWeight="700">
                        {person.name.slice(0, 1)}
                      </Text>
                    </YStack>
                  )}
                  <Text flex={1} textAlign="left" fontWeight={on ? '700' : '500'}>
                    {person.name}
                    {person.duo ? ' · Duo partner' : ''}
                  </Text>
                  <Icon name={on ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={on ? 'primary' : 'textMuted'} />
                </XStack>
              </Pressable>
            );
          })}
          {candidates.length > 12 ? (
            <Pressable
              accessibilityRole="button"
              aria-expanded={showAll}
              onPress={() => setShowAll(!showAll)}
              style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}
            >
              <Text color="$primary">{showAll ? 'Show fewer' : `Show all ${candidates.length}`}</Text>
            </Pressable>
          ) : null}
        </YStack>
      )}
      {picked.length === 2 && !confirming ? (
        <PrimaryButton testID="friend-intro-next" disabled={busy} onPress={() => setConfirming(true)}>
          {`Introduce ${nameOf(picked[0])} and ${nameOf(picked[1])}`}
        </PrimaryButton>
      ) : null}
      {picked.length === 2 && confirming ? (
        <YStack gap="$2" padding="$3" borderRadius={18} backgroundColor="$primarySoft">
          <Text>
            {nameOf(picked[0])} and {nameOf(picked[1])} will each see the other's profile and your first name. Only
            introduce people you think would genuinely like to meet.
          </Text>
          <PrimaryButton testID="friend-intro-send" disabled={busy} onPress={() => void send()}>
            Send the introduction
          </PrimaryButton>
          <SecondaryButton disabled={busy} onPress={() => setConfirming(false)}>
            Not now
          </SecondaryButton>
        </YStack>
      ) : null}

      <Text accessibilityLiveRegion="polite" color="$primary">
        {message}
      </Text>
      {query.data ? (
        <Pressable
          accessibilityRole="button"
          testID="friend-intro-settings"
          disabled={busy}
          onPress={() => void setOff(!off)}
          style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}
        >
          <Text color="$primary">
            {off ? 'Turn introductions from friends back on' : 'Don’t show me introductions from friends'}
          </Text>
        </Pressable>
      ) : null}
      <Text color="$textMuted" fontSize="$2">
        {FRIEND_INTRO_NOTE}
      </Text>
    </YStack>
  );
}
