import Checkbox from "expo-checkbox";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSignUpUser } from "../../api/hooks/useAuthenticate";
import CustomButton from "../../components/Buttons/CustomButton";
import FormError from "../../components/Form/FormError";
import TextField from "../../components/Form/TextField";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

export default function SignUpScreen({ navigation }) {
  const { t } = useI18n();
  const [fullName, setFullName] = React.useState("aye aye");
  const [email, setEmail] = React.useState("ayeminaung.mf@gmail.com");
  const [password, setPassword] = React.useState("password123");
  const [isChecked, setChecked] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const isFormValid = fullName !== "" && email !== "" && password !== "" && isChecked === true;
  const signupMutation = useSignUpUser();

  const handleSignUp = async () => {
    setErrorMessage("");
    const userData = {
      name: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: password,
    };

    try {
      await signupMutation.mutateAsync(userData);
      navigation.navigate("Verify", { email: email, name: fullName });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message || t("Couldn't create your account. Try again.")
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
        {t("It takes a minute. We'll email you a code to confirm it's you.")}
      </Text>

      <FormError message={errorMessage} />

      <TextField
        label="Full name"
        placeholder="Your full name"
        value={fullName}
        onChangeText={setFullName}
        autoComplete="name"
        textContentType="name"
      />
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
      <TextField
        label="Password"
        placeholder="At least 6 characters"
        secure
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
      />

      <Pressable
        onPress={() => setChecked(!isChecked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isChecked }}
        className="flex-row items-start gap-3 mb-5 py-1"
      >
        <Checkbox
          value={isChecked}
          onValueChange={setChecked}
          color={isChecked ? colors.primary : colors.faint}
          style={{ borderRadius: 5, width: 20, height: 20, marginTop: 1 }}
        />
        <Text className="flex-1 text-[15px] leading-[21px] text-ink">
          {t("I agree to the Terms of Service and Privacy Policy")}
        </Text>
      </Pressable>

      <CustomButton
        title={signupMutation.isPending ? "Creating account…" : "Create account"}
        disabled={!isFormValid || signupMutation.isPending}
        onPress={handleSignUp}
      />

      <View className="flex-row justify-center mt-5">
        <Text className="text-[15px] text-muted">{t("Already have an account?")} </Text>
        <Pressable onPress={() => navigation.navigate("Login")} hitSlop={8} accessibilityRole="link">
          <Text className="text-[15px] font-semibold text-primary">{t("Log in")}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
