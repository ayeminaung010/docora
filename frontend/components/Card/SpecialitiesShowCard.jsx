import { Pressable, Text, View } from "react-native";

// One cell of the specialty directory: render inside a panel whose
// inner wrapper has -mr-px -mb-px, so the outer hairlines are clipped.
export default function SpecialitiesShowCard({ name, icon, navigation }) {
  return (
    <Pressable
      onPress={() => navigation.navigate("FilterBySpecialty", { specialty: name })}
      accessibilityRole="button"
      className="w-1/2 h-[68px] flex-row items-center gap-3 px-3.5 border-r border-b border-rule active:bg-primary-wash"
    >
      <View className="w-10 h-10 rounded-xl bg-background items-center justify-center">{icon}</View>
      <Text numberOfLines={2} className="flex-1 text-[15px] leading-5 font-semibold text-ink">
        {name}
      </Text>
    </Pressable>
  );
}
