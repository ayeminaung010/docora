import Checkbox from "expo-checkbox";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { isMockApi } from "../../api/axiosInstance";
import { useLogInUser } from "../../api/hooks/useAuthenticate";
import CustomButton from "../../components/Buttons/CustomButton";
import FormError from "../../components/Form/FormError";
import TextField from "../../components/Form/TextField";
import { useAuth } from "../../components/Providers/AuthProvider";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

const LoginScreen = ({ navigation }) => {
  const { t } = useI18n();
  const [email, setEmail] = useState("ayeminaung.mf@gmail.com");
  const [password, setPassword] = useState("password123");
  const [isChecked, setChecked] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isFormValid = email !== "" && password !== "";

  const { login } = useAuth();

  const loginMutation = useLogInUser({
    onSuccess: (data) => {
      login(data.token, data.user);
    },
  });

  const handleLogIn = async () => {
    setErrorMessage("");
    const userData = {
      email: email.toLowerCase().trim(),
      password: password,
      rememberMe: isChecked,
    };
    try {
      await loginMutation.mutateAsync(userData);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message || t("Couldn't log in. Check your email and password and try again.")
      );
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text className="text-base leading-6 text-muted mb-6">{t("Welcome back. Use the email you signed up with.")}</Text>

      {isMockApi && (
        <View className="px-4 py-3 mb-5 rounded-[14px] bg-warn-wash">
          <Text className="text-[15px] font-semibold text-warn">{t("Sample data is on")}</Text>
          <Text className="text-sm leading-5 text-warn mt-0.5">
            {t("Any password works. An email with \"doctor\" opens the doctor app, \"new\" starts sign-up questions, anything else is a patient.")}
          </Text>
        </View>
      )}

      <FormError message={errorMessage} />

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
        placeholder="Your password"
        secure
        value={password}
        onChangeText={setPassword}
        autoComplete="password"
        textContentType="password"
      />

      <View className="flex-row items-center justify-between mb-5">
        <Pressable
          onPress={() => setChecked(!isChecked)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isChecked }}
          className="flex-row items-center gap-2.5 py-1"
        >
          <Checkbox
            value={isChecked}
            onValueChange={setChecked}
            color={isChecked ? colors.primary : colors.faint}
            style={{ borderRadius: 5, width: 20, height: 20 }}
          />
          <Text className="text-[15px] text-ink">{t("Remember me")}</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate("ForgotPassword")} hitSlop={8} accessibilityRole="link">
          <Text className="text-[15px] font-semibold text-primary">{t("Forgot password?")}</Text>
        </Pressable>
      </View>

      <CustomButton
        title={loginMutation.isPending ? "Logging in…" : "Log in"}
        disabled={!isFormValid || loginMutation.isPending}
        onPress={handleLogIn}
      />

      <View className="flex-row justify-center mt-5">
        <Text className="text-[15px] text-muted">{t("New to Docora?")} </Text>
        <Pressable onPress={() => navigation.navigate("SignUp")} hitSlop={8} accessibilityRole="link">
          <Text className="text-[15px] font-semibold text-primary">{t("Create an account")}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

export default LoginScreen;
