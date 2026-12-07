import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { TextInput, View } from "react-native";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

export default function SearchField({ className = "", ...inputProps }) {
  const { t } = useI18n();
  const [focused, setFocused] = useState(false);
  return (
    <View className={`flex-row items-center bg-card border rounded-[14px] px-4 h-[48px] ${focused ? "border-primary" : "border-rule"} ${className}`}>
      <Ionicons name="search" size={18} color={colors.muted} />
      <TextInput
        returnKeyType="search"
        placeholderTextColor={colors.faint}
        accessibilityLabel={t(inputProps.placeholder)}
        {...inputProps}
        placeholder={t(inputProps.placeholder)}
        onFocus={(e) => {
          setFocused(true);
          inputProps.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          inputProps.onBlur?.(e);
        }}
        className="flex-1 ml-2.5 h-full text-base text-ink"
      />
    </View>
  );
}
