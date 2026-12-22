import { useState } from "react";
import { Modal } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, YStack } from "tamagui";
import { answerMutualDelete, requestMutualDelete } from "../services/accountService";
import { friendlyError, isCancelledPopup } from "../services/errors";
import { hasPasswordLogin } from "../services/googleAuth";
import { PrimaryButton, SecondaryButton } from "./MuseButton";
import { PasswordField } from "./MuseInput";
import { showToast } from "./Toast";

type MutualDeleteSheetProps = {
  visible: boolean;
  /** "ask": you start it. "answer": they started it and you decide. */
  mode: "ask" | "answer";
  matchId: string;
  name: string;
  onClose: () => void;
};

/**
 * "Delete together": two people who found each other erase both accounts. The person who asks
 * and the person who agrees each confirm with their own password (or a fresh Google sign-in),
 * and nothing is deleted until the second person says yes.
 */
export function MutualDeleteSheet({ visible, mode, matchId, name, onClose }: MutualDeleteSheetProps) {
  const insets = useSafeAreaInsets();
  const first = name.split(" ")[0] || "them";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState<"main" | "decline" | null>(null);
  const usesPassword = hasPasswordLogin();

  const close = () => {
    if (working) return;
    setPassword("");
    setError(null);
    onClose();
  };

  const run = async (kind: "main" | "decline") => {
    if (working) return;
    if (kind === "main" && usesPassword && !password) return;
    setWorking(kind);
    setError(null);
    try {
      if (mode === "ask") {
        await requestMutualDelete(matchId, usesPassword ? password : null);
        showToast(`Asked ${first}. Nothing is deleted unless they say yes.`, "success");
      } else if (kind === "decline") {
        await answerMutualDelete(matchId, "decline", null);
        showToast("Kept both accounts. They've been told it's a no.");
      } else {
        const deleted = await answerMutualDelete(matchId, "accept", usesPassword ? password : null);
        if (deleted) showToast("Both accounts are deleted. Take care of each other.", "success");
      }
      setPassword("");
      onClose();
    } catch (err) {
      if (!isCancelledPopup(err)) setError(friendlyError(err, "That didn't work. Please try again."));
    } finally {
      setWorking(null);
    }
  };

  const confirmLabel = mode === "ask" ? `Ask ${first}` : "Yes, delete both accounts";

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <YStack flex={1} backgroundColor="$overlay" justifyContent="flex-end">
          <YStack
            backgroundColor="$background"
            borderTopLeftRadius="$6"
            borderTopRightRadius="$6"
            padding="$5"
            paddingBottom={Math.max(insets.bottom, 16) + 8}
            gap="$4"
          >
            <Text fontSize="$7" fontWeight="700" accessibilityRole="header">
              {mode === "ask" ? "Delete both accounts together?" : `${first} wants to delete both accounts`}
            </Text>
            <Text color="$textMuted">
              {mode === "ask"
                ? `You and ${first} would both erase your profiles, photos, matches and messages for good. ${first} has to say yes first, and nothing is deleted before they do. The request lapses after 24 hours.`
                : `If you agree, your account and ${first}'s are erased together, for good: profiles, photos, matches and messages. Saying no keeps everything as it is.`}
            </Text>
            <Text color="$textMuted" fontSize="$2">
              Any Paire Plus time you've paid for ends with the account. Reports made for safety may be kept as described in our Privacy Policy.
            </Text>
            {usesPassword ? (
              <PasswordField
                testID="mutual-delete-password"
                label="Enter your password to confirm"
                placeholder="Password"
                autoComplete="password"
                value={password}
                onChangeText={setPassword}
                error={error}
              />
            ) : (
              <YStack gap="$1">
                <Text color="$textMuted" fontSize="$2">
                  You'll confirm with Google before anything happens.
                </Text>
                {error ? <Text color="$error" fontSize="$2">{error}</Text> : null}
              </YStack>
            )}
            <PrimaryButton
              testID="mutual-delete-confirm"
              backgroundColor={mode === "ask" ? "$primary" : "$error"}
              pressStyle={{ opacity: 0.9 }}
              onPress={() => void run("main")}
              disabled={usesPassword && !password}
              loading={working === "main"}
            >
              {usesPassword ? confirmLabel : `${confirmLabel} with Google`}
            </PrimaryButton>
            {mode === "answer" ? (
              <SecondaryButton testID="mutual-delete-decline" onPress={() => void run("decline")} loading={working === "decline"} disabled={Boolean(working)}>
                No, keep my account
              </SecondaryButton>
            ) : null}
            <SecondaryButton onPress={close} disabled={Boolean(working)}>
              {mode === "ask" ? "Cancel" : "Decide later"}
            </SecondaryButton>
          </YStack>
        </YStack>
      </KeyboardAvoidingView>
    </Modal>
  );
}
