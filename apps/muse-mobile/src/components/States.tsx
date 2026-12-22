import type { ReactNode } from "react";
import { Spinner, Text, YStack, useTheme } from "tamagui";
import { balanceStyle, ELEVATION, isWeb, onWeb } from "../theme/ui";
import { Icon, IconName } from "./Icon";

type EmptyStateProps = {
  icon: IconName;
  title: string;
  message?: string;
  children?: ReactNode;
  testID?: string;
};

export function EmptyState({ icon, title, message, children, testID }: EmptyStateProps) {
  const theme = useTheme();
  // Browser: the icon sits on a soft halo (two concentric tints), the title balances across lines and is a heading.
  const halo = theme.primarySoft?.val ? `0 0 0 10px ${theme.primarySoft.val}66, ${ELEVATION.card}` : ELEVATION.card;
  return (
    <YStack testID={testID} flex={1} alignItems="center" justifyContent="center" padding="$6" gap="$3">
      <YStack
        width={72}
        height={72}
        borderRadius={36}
        backgroundColor="$primarySoft"
        alignItems="center"
        justifyContent="center"
        {...onWeb({ marginBottom: 8, style: { boxShadow: halo } })}
      >
        <Icon name={icon} size={34} color="primary" />
      </YStack>
      <Text fontSize="$6" fontWeight="700" textAlign="center" {...onWeb({ accessibilityRole: "header", maxWidth: 360, style: balanceStyle })}>
        {title}
      </Text>
      {message ? (
        <Text color="$textMuted" textAlign="center" maxWidth={isWeb ? 360 : 320} {...onWeb({ lineHeight: 22, style: { textWrap: "pretty" } })}>
          {message}
        </Text>
      ) : null}
      {children ? (
        <YStack gap="$2" width="100%" maxWidth={320} marginTop="$2">
          {children}
        </YStack>
      ) : null}
    </YStack>
  );
}

export function LoadingView({ label }: { label?: string }) {
  const theme = useTheme();
  return (
    <YStack flex={1} alignItems="center" justifyContent="center" gap="$3" padding="$6" {...onWeb({ role: "status", "aria-busy": true, "aria-label": label ?? "Loading" })}>
      <Spinner size="large" color={theme.primary?.val} />
      {label ? <Text color="$textMuted">{label}</Text> : null}
    </YStack>
  );
}
