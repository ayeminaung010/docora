import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

// Inline error banner for a whole form (server errors, failed submits).
export default function FormError({ message }) {
  const { t } = useI18n();
  if (!message) return null;
  return (
    <View accessibilityLiveRegion="polite" className="flex-row items-start gap-2.5 bg-danger-wash rounded-[14px] px-4 py-3 mb-5">
      <Ionicons name="alert-circle" size={18} color={colors.danger} style={{ marginTop: 1 }} />
      <Text className="flex-1 text-[15px] leading-[21px] text-danger">{t(message)}</Text>
    </View>
  );
}
