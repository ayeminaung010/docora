import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import Logo from "../../assets/logo/docora_hospital.svg";
import CustomButton from "../../components/Buttons/CustomButton";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

// The pulse line from the logo's cross, drawn across the welcome screen.
const PulseLine = () => (
  <Svg width="100%" height={72} viewBox="0 0 360 72" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Path
      d="M0 44 H150 L160 44 L170 14 L182 64 L192 30 L200 44 H360"
      stroke={colors.primary}
      strokeWidth={2}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);

export default function AuthScreen({ navigation }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 12 }} className="flex-1 bg-background px-6">
      <Logo width={68} height={56} color={colors.primary} accessibilityLabel="Docora" />

      <View className="flex-1 justify-center">
        <PulseLine />
      </View>

      <Text accessibilityRole="header" className="font-display text-[40px] leading-[46px] text-ink">
        {t("See a doctor without the waiting room.")}
      </Text>
      <Text className="text-[17px] leading-[26px] text-muted mt-4 mb-8 max-w-[330px]">
        {t("Book a 15-minute chat, call or video visit with a verified doctor.")}
      </Text>

      <CustomButton title="Create account" onPress={() => navigation.navigate("SignUp")} />
      <CustomButton title="Log in" variant="secondary" onPress={() => navigation.navigate("Login")} />
    </View>
  );
}
