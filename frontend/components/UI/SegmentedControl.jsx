import { Pressable, Text, View } from "react-native";

// Two-or-more option switch: Upcoming / Past tabs, Yes / No answers.
export default function SegmentedControl({ options, value, onChange, className = "" }) {
  return (
    <View className={`flex-row p-1 rounded-[12px] bg-rule/60 ${className}`}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            className={`flex-1 h-10 items-center justify-center rounded-[9px] ${active ? "bg-card" : ""}`}
          >
            <Text className={`text-[15px] ${active ? "font-semibold text-ink" : "text-muted"}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const yesNo = [
  { label: "Yes", value: "Yes" },
  { label: "No", value: "No" },
];
