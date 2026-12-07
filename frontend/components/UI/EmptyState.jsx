import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

export default function EmptyState({ icon = "file-tray-outline", title, body, tone = "muted", className = "" }) {
  const { t } = useI18n();
  const danger = tone === "danger";
  return (
    <View className={`items-center px-8 py-12 ${className}`}>
      <View className={`w-14 h-14 rounded-2xl items-center justify-center ${danger ? "bg-danger-wash" : "bg-primary-wash"}`}>
        <Ionicons name={icon} size={26} color={danger ? colors.danger : colors.primary} />
      </View>
      <Text className="text-[17px] font-semibold text-ink text-center mt-4">{t(title)}</Text>
      {body ? <Text className="text-[15px] leading-[22px] text-muted text-center mt-1.5">{t(body)}</Text> : null}
    </View>
  );
}
