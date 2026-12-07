import React from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useResendSignUpOTP, useVerifyOTP } from "../../api/hooks/useAuthenticate";
import CustomButton from "../../components/Buttons/CustomButton";
import CodeField from "../../components/Form/CodeField";
import { useAuth } from "../../components/Providers/AuthProvider";
import { useI18n } from "../../i18n";

export default function VerifyScreen({ navigation, route }) {
  const { t } = useI18n();
  const { user } = useAuth();
  const { email, name } = user || route?.params;

  const [otp, setOtp] = React.useState("");
  const verifyOTPMutation = useVerifyOTP();
  const resendOTPMutation = useResendSignUpOTP();

  const isVerify = otp !== "";

  const handleVerifyOTP = async () => {
    try {
      await verifyOTPMutation.mutateAsync({ email: email, otp: otp.trim() });
      navigation.navigate("Login");
    } catch (error) {
      Alert.alert(t("That code didn't work"),
        error.response?.data?.message || error.message || t("Check the code and try again.")
      );
    }
  };

  const handleResendOTP = async () => {
    if (resendOTPMutation.isPending) return;
    try {
      await resendOTPMutation.mutateAsync({ email, name });
      Alert.alert(t("Code sent"), t("We emailed you a new code."));
    } catch (error) {
      Alert.alert(t("Couldn't send a new code"),
        error.response?.data?.message || error.message || t("Try again in a few minutes.")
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
        title={verifyOTPMutation.isPending ? "Checking…" : "Verify email"}
        disabled={!isVerify || verifyOTPMutation.isPending}
        onPress={handleVerifyOTP}
      />
      <View className="flex-row justify-center mt-5">
        <Text className="text-[15px] text-muted">{t("Didn't get it?")} </Text>
        <Pressable onPress={handleResendOTP} hitSlop={8} accessibilityRole="button">
          <Text className="text-[15px] font-semibold text-primary">
            {t(resendOTPMutation.isPending ? "Sending…" : "Send a new code")}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
