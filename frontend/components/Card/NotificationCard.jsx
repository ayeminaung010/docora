import AntDesign from "@expo/vector-icons/AntDesign";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../constant/theme";
import { notiDateFormat } from "../../utils/helper";
import { useI18n } from "../../i18n";

const styleByType = {
  CALL_STARTED: { icon: <Ionicons name="videocam" size={20} color={colors.primary} />, well: "bg-primary-wash" },
  CHAT_STARTED: { icon: <Ionicons name="chatbubbles" size={20} color={colors.primary} />, well: "bg-primary-wash" },
  APPOINTMENT_CONFIRMED: { icon: <AntDesign name="checkcircle" size={18} color={colors.success} />, well: "bg-success-wash" },
  APPOINTMENT_CANCELED: { icon: <Ionicons name="alert-circle" size={20} color={colors.danger} />, well: "bg-danger-wash" },
};
const fallback = { icon: <Ionicons name="notifications" size={20} color={colors.muted} />, well: "bg-background" };

export default function NotificationCard({ noti }) {
  const { t } = useI18n();
  const { icon, well } = styleByType[noti?.type] || fallback;

  return (
    <>
      <Pressable
        onPress={() => console.log("Notification pressed", noti?.id)}
        accessibilityRole="button"
        className="flex-row gap-3 px-4 py-3.5 bg-card active:opacity-80"
      >
        <View className={`w-10 h-10 rounded-xl items-center justify-center ${well}`}>{icon}</View>
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text className={`flex-1 text-[15px] text-ink ${noti?.isRead ? "" : "font-semibold"}`}>{noti?.title}</Text>
            {!noti?.isRead && <View accessibilityLabel={t("Unread")} className="w-2 h-2 rounded-full bg-primary" />}
          </View>
          <Text className="text-sm leading-5 text-muted mt-0.5">{noti?.body}</Text>
          <Text className="text-xs text-faint mt-1.5">{notiDateFormat(noti?.createdAt)}</Text>
        </View>
      </Pressable>
      <View className="h-px bg-rule ml-[68px]" />
    </>
  );
}
