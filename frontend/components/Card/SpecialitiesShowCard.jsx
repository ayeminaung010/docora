import { Pressable, Text, View } from "react-native";
import { useI18n } from "../../i18n";

// One cell of the specialty directory: render inside a panel whose
// inner wrapper has -mr-px -mb-px, so the outer hairlines are clipped.
export default function SpecialitiesShowCard({ name, icon, navigation }) {
  const { t } = useI18n();
  return (
    <Pressable
      onPress={() => navigation.navigate("FilterBySpecialty", { specialty: name })}
      accessibilityRole="button"
      className="w-1/2 min-h-[96px] p-3.5 gap-2.5 border-r border-b border-rule active:bg-primary-wash"
    >
      <View className="w-10 h-10 rounded-xl bg-primary-wash items-center justify-center">{icon}</View>
      <Text numberOfLines={2} className="text-[15px] leading-5 font-semibold text-ink">
        {t(name)}
      </Text>
    </Pressable>
  );
}
