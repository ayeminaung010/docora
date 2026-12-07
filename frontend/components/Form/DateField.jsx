import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

// Tappable field that opens a date picker; the picker itself stays with the caller.
export default function DateField({ label, value, placeholder = "Pick a date", onPress, error }) {
  const { t } = useI18n();
  return (
    <View className="w-full">
      {label ? <Text className="text-sm font-semibold text-ink mb-2">{t(label)}</Text> : null}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${t(label)}: ${value || t("not set")}`}
        className={`h-[52px] px-4 flex-row items-center justify-between bg-card border rounded-[14px] ${
          error ? "border-danger" : "border-rule"
        }`}
      >
        <Text className={`text-base ${value ? "text-ink" : "text-faint"}`}>{value || t(placeholder)}</Text>
        <Ionicons name="calendar-outline" size={18} color={colors.muted} />
      </Pressable>
      {error ? <Text className="text-sm text-danger mt-1.5">{t(error)}</Text> : null}
    </View>
  );
}
