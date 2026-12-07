import React, { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useResetPassword } from "../../api/hooks/useAuthenticate";
import CustomButton from "../../components/Buttons/CustomButton";
import TextField from "../../components/Form/TextField";
import { useI18n } from "../../i18n";

export default function PasswordReset({ navigation, route }) {
  const { t } = useI18n();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { email, otp } = route.params;

  const resetPasswordMutation = useResetPassword();

  const isFormValid = newPassword.length >= 6 && newPassword === confirmPassword;
  const mismatch = confirmPassword !== "" && newPassword !== confirmPassword;

  const handlePasswordReset = async () => {
    try {
      await resetPasswordMutation.mutateAsync({ email, otp, newPassword });
      Alert.alert(t("Password changed"), t("Log in with your new password."), [
        { text: "Log in", onPress: () => navigation.navigate("Login") },
      ]);
    } catch (error) {
      Alert.alert(t("Couldn't change your password"),
        error.response?.data?.message || error.message || t("Try again.")
      );
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-base leading-6 text-muted mb-6">{t("Choose a password you don't use anywhere else.")}</Text>

      <TextField
        label="New password"
        placeholder="At least 6 characters"
        secure
        value={newPassword}
        onChangeText={setNewPassword}
        textContentType="newPassword"
        hint="Use 6 or more characters."
      />
      <TextField
        label="Confirm new password"
        placeholder="Type it again"
        secure
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        textContentType="newPassword"
        error={mismatch ? "Passwords don't match." : undefined}
      />

      <CustomButton
        title={resetPasswordMutation.isPending ? "Saving…" : "Save new password"}
        disabled={!isFormValid || resetPasswordMutation.isPending}
        onPress={handlePasswordReset}
      />
      <View className="flex-row justify-center mt-5">
        <Text className="text-[15px] text-muted">{t("Remembered it?")} </Text>
        <Pressable onPress={() => navigation.navigate("Login")} hitSlop={8} accessibilityRole="link">
          <Text className="text-[15px] font-semibold text-primary">{t("Log in")}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
