import type { ReactNode } from "react";
import { Platform } from "react-native";
import { Text, XStack, YStack } from "tamagui";
import { balanceStyle, isWeb, onWeb, webMotionStyle } from "../theme/ui";
import { IconButton } from "./IconButton";
import { Screen } from "./Screen";

type OnboardingLayoutProps = {
  step: number;
  total: number;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  footer: ReactNode;
  children: ReactNode;
};

export function OnboardingLayout({ step, total, title, subtitle, onBack, footer, children }: OnboardingLayoutProps) {
  return (
    <Screen scroll footer={footer}>
      <XStack alignItems="center" gap="$3" marginBottom="$4" minHeight={44}>
        {onBack ? (
          <IconButton icon="chevron-back" accessibilityLabel="Go back" onPress={onBack} size={40} iconSize={26} />
        ) : null}
        <XStack
          flex={1}
          gap={6}
          accessibilityRole="progressbar"
          accessibilityLabel={`Step ${step} of ${total}`}
          accessibilityValue={{ min: 1, max: total, now: step }}
        >
          {Array.from({ length: total }, (_, index) => (
            <YStack
              key={index}
              flex={1}
              height={isWeb ? 6 : 5}
              borderRadius={3}
              backgroundColor={index < step ? "$primary" : "$border"}
              {...onWeb({ style: webMotionStyle() })}
            />
          ))}
        </XStack>
        {/* Browser: say it in words as well as in the bar (the bar itself already announces the step). */}
        {Platform.OS === "web" ? (
          <Text fontSize="$1" color="$textMuted" minWidth={48} textAlign="right" aria-hidden>
            {`${step} of ${total}`}
          </Text>
        ) : null}
      </XStack>
      <YStack gap="$2" marginBottom="$5">
        <Text fontSize="$8" fontWeight="700" accessibilityRole="header" {...onWeb({ style: balanceStyle })}>
          {title}
        </Text>
        {subtitle ? <Text color="$textMuted" fontSize="$4" {...onWeb({ lineHeight: 24, style: { textWrap: "pretty" } })}>{subtitle}</Text> : null}
      </YStack>
      <YStack gap="$5">{children}</YStack>
    </Screen>
  );
}
