import Ionicons from "@expo/vector-icons/Ionicons";
import { TextInput, View } from "react-native";
import { colors } from "../../constant/theme";

export default function SearchField({ className = "", ...inputProps }) {
  return (
    <View className={`flex-row items-center bg-card border border-rule rounded-[14px] px-4 h-[48px] ${className}`}>
      <Ionicons name="search" size={18} color={colors.muted} />
      <TextInput
        returnKeyType="search"
        placeholderTextColor={colors.faint}
        accessibilityLabel={inputProps.placeholder}
        {...inputProps}
        className="flex-1 ml-2.5 h-full text-base text-ink"
      />
    </View>
  );
}
