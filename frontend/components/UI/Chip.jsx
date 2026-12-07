import { Pressable, Text } from "react-native";

// Selectable tag (filters, review tags). Without onPress it renders as a static label.
export default function Chip({ label, selected = false, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityState={onPress ? { selected } : undefined}
      className={`h-9 px-3.5 rounded-[10px] items-center justify-center border ${
        selected ? "bg-primary border-primary" : "bg-card border-rule"
      }`}
    >
      <Text className={`text-sm ${selected ? "font-semibold text-white" : "text-ink"}`}>{label}</Text>
    </Pressable>
  );
}
