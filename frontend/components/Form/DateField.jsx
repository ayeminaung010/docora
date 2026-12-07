import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../constant/theme";

// Tappable field that opens a date picker; the picker itself stays with the caller.
export default function DateField({ label, value, placeholder = "mm/dd/yyyy", onPress, error }) {
  return (
    <View className="w-full">
      {label ? <Text className="text-sm font-semibold text-ink mb-2">{label}</Text> : null}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || "not set"}`}
        className={`h-[52px] px-4 flex-row items-center justify-between bg-card border rounded-[14px] ${
          error ? "border-danger" : "border-rule"
        }`}
      >
        <Text className={`text-base ${value ? "text-ink" : "text-faint"}`}>{value || placeholder}</Text>
        <Ionicons name="calendar-outline" size={18} color={colors.muted} />
      </Pressable>
      {error ? <Text className="text-sm text-danger mt-1.5">{error}</Text> : null}
    </View>
  );
}
