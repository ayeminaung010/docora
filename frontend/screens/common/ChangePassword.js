import { useState } from "react";
import { Alert, ScrollView, Text } from "react-native";
import { useChangePassword } from "../../api/hooks/useAuthenticate";
import CustomButton from "../../components/Buttons/CustomButton";
import TextField from "../../components/Form/TextField";
import { useI18n } from "../../i18n";

export default function ChangePassword({ navigation }) {
  const { t } = useI18n();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const tooShort = newPassword.length > 0 && newPassword.length < 6;
  const mismatch = confirmPassword.length > 0 && confirmPassword !== newPassword;
  const valid = oldPassword && newPassword.length >= 6 && confirmPassword === newPassword;
  const { mutate: changePassword, isPending } = useChangePassword();

  const submit = () =>
    changePassword(
      { oldPassword, newPassword },
      {
        onSuccess: () => {
          Alert.alert(t("Password changed"));
          navigation.goBack();
        },
        onError: (error) => Alert.alert(t("Couldn't change your password"), error?.response?.data?.message || t("Try again.")),
      }
    );

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-[15px] leading-[22px] text-muted mb-6">
        {t("You'll stay logged in on this phone. Other devices will need the new password.")}
      </Text>

      <TextField
        label="Current password"
        secure
        value={oldPassword}
        onChangeText={setOldPassword}
        autoComplete="current-password"
        textContentType="password"
      />
      <TextField
        label="New password"
        secure
        hint="At least 6 characters"
        error={tooShort ? "Use at least 6 characters." : undefined}
        value={newPassword}
        onChangeText={setNewPassword}
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <TextField
        label="Confirm new password"
        secure
        error={mismatch ? "Passwords don't match." : undefined}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        autoComplete="new-password"
        textContentType="newPassword"
      />

      <CustomButton className="mt-2" title="Change password" onPress={submit} disabled={!valid || isPending} />
    </ScrollView>
  );
}
