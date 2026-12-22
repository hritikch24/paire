import { useEffect, useState } from "react";
import { Modal } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, YStack } from "tamagui";
import { usePhoneForm } from "../hooks/usePhoneForm";
import { friendlyError } from "../services/errors";
import { removePhone, savePhone } from "../services/phoneService";
import { GhostButton, PrimaryButton, SecondaryButton } from "./MuseButton";
import { PhoneField } from "./PhoneField";
import { showToast } from "./Toast";

type PhoneNumberSheetProps = {
  visible: boolean;
  uid: string;
  /** The saved E.164 number, if any. */
  stored: string | null;
  onClose: () => void;
  /** Called with the new saved number (null once removed). */
  onSaved: (e164: string | null) => void;
};

/** Settings → Account → Mobile number: add, change or remove. Browser app only (the row is web-only). */
export function PhoneNumberSheet({ visible, uid, stored, onClose, onSaved }: PhoneNumberSheetProps) {
  const insets = useSafeAreaInsets();
  const form = usePhoneForm(stored);
  const [busy, setBusy] = useState<"save" | "remove" | null>(null);
  const { reset } = form;

  useEffect(() => {
    if (visible) reset(stored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, stored]);

  const close = () => { if (!busy) onClose(); };

  const handleSave = async () => {
    if (busy || !form.check() || !form.e164) return;
    setBusy("save");
    try {
      await savePhone(uid, { e164: form.e164, country: form.countryIso });
      onSaved(form.e164);
      showToast(stored ? "Mobile number updated." : "Mobile number added.", "success");
      onClose();
    } catch (error) {
      showToast(friendlyError(error, "We couldn't save that. Please try again."), "error");
    } finally {
      setBusy(null);
    }
  };

  const handleRemove = async () => {
    if (busy) return;
    setBusy("remove");
    try {
      await removePhone(uid);
      onSaved(null);
      showToast("Mobile number removed.", "success");
      onClose();
    } catch (error) {
      showToast(friendlyError(error, "We couldn't remove that. Please try again."), "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <YStack flex={1} backgroundColor="$overlay" justifyContent="flex-end" alignItems="center">
          <YStack
            width="100%"
            maxWidth={520}
            backgroundColor="$background"
            borderTopLeftRadius="$6"
            borderTopRightRadius="$6"
            padding="$5"
            paddingBottom={Math.max(insets.bottom, 16) + 8}
            gap="$4"
            testID="phone-sheet"
          >
            <Text fontSize="$7" fontWeight="700" accessibilityRole="header">
              {stored ? "Change mobile number" : "Add a mobile number"}
            </Text>
            <PhoneField
              testID="phone"
              country={form.country}
              onCountryChange={form.setCountry}
              value={form.text}
              onChangeText={form.setText}
              error={form.error}
              onBlur={() => void form.check()}
              onSubmit={() => void handleSave()}
            />
            <PrimaryButton testID="phone-save" onPress={handleSave} disabled={form.empty || !form.e164} loading={busy === "save"}>
              Save
            </PrimaryButton>
            {stored ? (
              <SecondaryButton testID="phone-remove" onPress={handleRemove} loading={busy === "remove"} disabled={busy === "save"}>
                Remove my number
              </SecondaryButton>
            ) : null}
            <GhostButton testID="phone-cancel" onPress={close} disabled={busy !== null}>
              Cancel
            </GhostButton>
          </YStack>
        </YStack>
      </KeyboardAvoidingView>
    </Modal>
  );
}
