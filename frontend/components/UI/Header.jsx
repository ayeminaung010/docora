import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

export const BackButton = ({ onPress }) => {
  const { t } = useI18n();
  return (
  <Pressable
    onPress={onPress}
    hitSlop={6}
    accessibilityRole="button"
    accessibilityLabel={t("Go back")}
    className="w-11 h-11 rounded-full bg-card border border-rule items-center justify-center active:opacity-70"
  >
    <Ionicons name="chevron-back" size={22} color={colors.ink} />
  </Pressable>
  );
};

export const CustomHeader = ({ title, navigation, right }) => {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();

  return (
    <View style={{ paddingTop: insets.top + 8 }} className="bg-background px-5 pb-3 flex-row items-center gap-3">
      <BackButton onPress={() => navigation.goBack()} />
      <Text accessibilityRole="header" numberOfLines={1} className="flex-1 font-display text-[22px] text-ink">
        {t(title)}
      </Text>
      {right}
    </View>
  );
};
