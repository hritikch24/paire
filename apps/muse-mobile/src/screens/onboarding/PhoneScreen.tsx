import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { Keyboard } from "react-native";
import { Text, XStack, YStack } from "tamagui";
import { Icon } from "../../components/Icon";
import { OnboardingLayout } from "../../components/OnboardingLayout";
import { PrimaryButton, SecondaryButton } from "../../components/MuseButton";
import { PhoneField } from "../../components/PhoneField";
import { showToast } from "../../components/Toast";
import { usePhoneForm } from "../../hooks/usePhoneForm";
import type { OnboardingStackParamList } from "../../navigation/types";
import { friendlyError } from "../../services/errors";
import { loadPhone, savePhone } from "../../services/phoneService";
import { useAuthStore } from "../../store/authStore";
import { PHONE_ASSURANCES } from "../../utils/phone";
import { ONBOARDING_STEPS } from "../../utils/profile";

/**
 * Optional second look in sign-up, browser app only: add a mobile number or skip. Nothing here can
 * block the rest of sign-up, and the number is stored privately and unverified (see phoneService).
 */
export function PhoneScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<OnboardingStackParamList>>();
  const uid = useAuthStore((state) => state.user?.uid);
  const form = usePhoneForm();
  const [saving, setSaving] = useState(false);
  const { reset } = form;

  // Coming back to this step shows what was saved before.
  useEffect(() => {
    if (!uid) return;
    void loadPhone(uid).then((stored) => { if (stored) reset(stored.e164); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const next = () => navigation.navigate("Photos");

  const handleSave = async () => {
    if (!uid || saving) return;
    if (!form.check() || !form.e164) return;
    Keyboard.dismiss();
    setSaving(true);
    try {
      await savePhone(uid, { e164: form.e164, country: form.countryIso });
      next();
    } catch (error) {
      // Never a blocker: say so, and the member can still skip.
      showToast(friendlyError(error, "We couldn't save that. You can add it later in Settings."), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <OnboardingLayout
      step={1}
      total={ONBOARDING_STEPS}
      title="Add a mobile number?"
      subtitle="Totally optional. Skip it and nothing changes."
      onBack={() => navigation.goBack()}
      footer={
        <YStack gap="$2">
          <PrimaryButton testID="phone-save" onPress={handleSave} disabled={form.empty || !form.e164} loading={saving}>
            Save and continue
          </PrimaryButton>
          <SecondaryButton testID="phone-skip" onPress={next}>
            Skip for now
          </SecondaryButton>
        </YStack>
      }
    >
      <PhoneField
        testID="phone"
        country={form.country}
        onCountryChange={form.setCountry}
        value={form.text}
        onChangeText={form.setText}
        error={form.error}
        onBlur={() => void form.check()}
        onSubmit={() => void handleSave()}
        autoFocus
      />
      <YStack gap="$3" testID="phone-assurances">
        {PHONE_ASSURANCES.map((item) => (
          <XStack key={item.title} gap="$3" alignItems="flex-start">
            <YStack width={36} height={36} borderRadius={12} backgroundColor="$primarySoft" alignItems="center" justifyContent="center">
              <Icon name={item.icon} color="primary" size={18} />
            </YStack>
            <YStack flex={1} gap={2}>
              <Text fontWeight="700" fontSize="$3">{item.title}</Text>
              <Text color="$textMuted" fontSize="$2" lineHeight={19}>{item.text}</Text>
            </YStack>
          </XStack>
        ))}
      </YStack>
    </OnboardingLayout>
  );
}
