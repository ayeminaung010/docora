import { useState } from "react";
import { Alert, ScrollView, Text } from "react-native";
import { useForgotPassword } from "../../api/hooks/useAuthenticate";
import CustomButton from "../../components/Buttons/CustomButton";
import TextField from "../../components/Form/TextField";
import { useI18n } from "../../i18n";

const ForgotPasswordScreen = ({ navigation }) => {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const forgotPasswordMutation = useForgotPassword();

  const handleForgotPassword = async () => {
    try {
      await forgotPasswordMutation.mutateAsync(email);
      navigation.navigate("PasswordOTP", { email: email });
    } catch (error) {
      Alert.alert(t("Couldn't send the code"),
        error.response?.data?.message || error.message || t("Check the email address and try again.")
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
        {t("Enter the email on your account. We'll send a code so you can set a new password.")}
      </Text>
      <TextField
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <CustomButton
        title={forgotPasswordMutation.isPending ? "Sending…" : "Send code"}
        disabled={email === "" || forgotPasswordMutation.isPending}
        onPress={handleForgotPassword}
      />
    </ScrollView>
  );
};

export default ForgotPasswordScreen;
