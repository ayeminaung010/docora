import React from "react";
import { Alert, ScrollView, Text } from "react-native";
import { useVerifyOTP } from "../../api/hooks/useAuthenticate";
import CustomButton from "../../components/Buttons/CustomButton";
import CodeField from "../../components/Form/CodeField";
import { useI18n } from "../../i18n";

export default function PasswordOTP({ navigation, route }) {
  const { t } = useI18n();
  const [otp, setOtp] = React.useState("");
  const { email } = route.params;
  const verifyOTPMutation = useVerifyOTP();

  const isVerify = otp !== "";

  const handleVerifyOTP = async () => {
    try {
      await verifyOTPMutation.mutateAsync({ email: email, otp: otp.trim() });
      navigation.navigate("PasswordReset", { email: email, otp: otp });
    } catch (error) {
      Alert.alert(t("That code didn't work"),
        error.response?.data?.message || error.message || t("Check the code and try again.")
      );
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-base leading-6 text-muted mb-6">
        Enter the 6-digit code we sent to <Text className="font-semibold text-ink">{email}</Text>.
      </Text>
      <CodeField value={otp} onChangeText={setOtp} />
      <CustomButton
        title={verifyOTPMutation.isPending ? "Checking…" : "Continue"}
        disabled={!isVerify || verifyOTPMutation.isPending}
        onPress={handleVerifyOTP}
      />
    </ScrollView>
  );
}
