import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Doctor from "../../assets/icon/doctor.svg";
import Health from "../../assets/icon/health.svg";
import CustomButton from "../../components/Buttons/CustomButton";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

const roles = [
  {
    value: "Patient",
    title: "I'm a patient",
    body: "Find doctors, book visits and keep your health details in one place.",
    Icon: Health,
  },
  {
    value: "Doctor",
    title: "I'm a doctor",
    body: "Offer consultations, manage your schedule and write visit notes.",
    Icon: Doctor,
  },
];

export default function RoleSelector({ navigation }) {
  const { t } = useI18n();
  const [role, setRole] = useState("");
  const insets = useSafeAreaInsets();

  function navigateNext() {
    if (role === "Doctor") {
      navigation.navigate("VerifyIdentity");
    } else if (role === "Patient") {
      navigation.navigate("PatientInfo");
    }
  }

  return (
    <View style={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 12 }} className="flex-1 bg-background px-5">
      <Text accessibilityRole="header" className="font-display text-[32px] leading-[38px] text-ink">
        {t("How will you use Docora?")}
      </Text>
      <Text className="text-base leading-6 text-muted mt-2 mb-7">{t("We'll set up the app around your answer.")}</Text>

      <View className="gap-3" accessibilityRole="radiogroup">
        {roles.map(({ value, title, body, Icon }) => {
          const selected = role === value;
          return (
            <Pressable
              key={value}
              onPress={() => setRole(value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              className={`flex-row items-start gap-4 p-4 rounded-[20px] border-2 ${
                selected ? "bg-primary-wash border-primary" : "bg-card border-transparent"
              }`}
            >
              <View className={`w-12 h-12 rounded-2xl items-center justify-center ${selected ? "bg-card" : "bg-background"}`}>
                <Icon width={26} height={26} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-[17px] font-semibold text-ink">{t(title)}</Text>
                <Text className="text-[15px] leading-[21px] text-muted mt-1">{t(body)}</Text>
              </View>
              <View
                className={`w-5 h-5 mt-0.5 rounded-full border-2 items-center justify-center ${
                  selected ? "border-primary" : "border-rule"
                }`}
              >
                {selected && <View className="w-2.5 h-2.5 rounded-full bg-primary" />}
              </View>
            </Pressable>
          );
        })}
      </View>

      {role === "Doctor" && (
        <View className="flex-row items-start gap-2.5 mt-4 px-4 py-3 rounded-[14px] bg-warn-wash">
          <Ionicons name="information-circle" size={18} color={colors.warn} style={{ marginTop: 1 }} />
          <Text className="flex-1 text-[15px] leading-[21px] text-warn">
            {t("Next, you'll upload your medical license. We review it before you can take consultations.")}
          </Text>
        </View>
      )}

      <View className="flex-1" />
      <CustomButton title="Continue" disabled={!role} onPress={navigateNext} />
    </View>
  );
}
