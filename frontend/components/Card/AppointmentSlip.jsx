import FontAwesome from "@expo/vector-icons/FontAwesome";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";
import Avatar from "../UI/Avatar";
import { colors } from "../../constant/theme";
import { getReadyTime, getTodayOrTommorow, isSessionEnd } from "../../utils/helper";
import { useI18n } from "../../i18n";

export const renderChannelIcon = (channelType, color, size = 16) => {
  switch (channelType) {
    case "Chat":
      return <Ionicons name="chatbubbles-outline" size={size} color={color} />;
    case "Video":
      return <FontAwesome name="video-camera" size={size - 2} color={color} />;
    case "Call":
      return <Ionicons name="call-outline" size={size} color={color} />;
    case "Completed":
      return <Ionicons name="document-text-outline" size={size} color={color} />;
    default:
      return <Ionicons name="calendar-outline" size={size} color={color} />;
  }
};

const badgeStyles = {
  Ready: ["bg-success-wash", "text-success"],
  Completed: ["bg-success-wash", "text-success"],
  Missed: ["bg-warn-wash", "text-warn"],
  Cancelled: ["bg-rule/40", "text-muted"],
};

const channelLabels = { Chat: "Chat consultation", Video: "Video consultation", Call: "Call consultation" };

const StatusBadge = ({ label }) => {
  const { t } = useI18n();
  const [box, text] = badgeStyles[label];
  return (
    <View className={`px-2 py-1 rounded-md ${box}`}>
      <Text className={`text-xs font-semibold ${text}`}>{t(label)}</Text>
    </View>
  );
};

// The perforation between the slip and its stub, with a notch cut at each end.
const Perforation = ({ notchColor }) => (
  <View className="w-[1px] self-stretch items-center justify-between py-3">
    {Array.from({ length: 12 }, (_, i) => (
      <View key={i} className="w-[1px] h-1.5 bg-rule" />
    ))}
    <View className="absolute -top-2.5 w-5 h-5 rounded-full" style={{ left: -10, backgroundColor: notchColor }} />
    <View className="absolute -bottom-2.5 w-5 h-5 rounded-full" style={{ left: -10, backgroundColor: notchColor }} />
  </View>
);

/**
 * An appointment drawn as a clinic appointment slip: person and channel on the left,
 * a tear-off stub with the time on the right. Shared by the patient and doctor schedules.
 */
export default function AppointmentSlip({
  photo,
  name,
  detail,
  detailIcon,
  date,
  time,
  channelType,
  mode,
  status,
  onPrimary,
  onCancel,
  missedAction,
}) {
  const { t } = useI18n();
  const ready = getReadyTime(date, time, 5);
  const isToday = getTodayOrTommorow(date) === "Today";
  const [rawClock, meridiem] = (time || "").split(" ");
  const clock = rawClock?.replace(/^0/, "");

  let badge = null;
  if (ready) badge = "Ready";
  else if (mode === "past" && status === "missed") badge = "Missed";
  else if (status === "cancelled") badge = "Cancelled";
  else if (isSessionEnd(date, time) && status === "completed") badge = "Completed";

  let primary = null;
  if (mode === "upcoming") {
    primary = {
      title: isToday ? "Join now" : "Opens 5 min before",
      icon: renderChannelIcon(channelType, ready ? "#fff" : colors.muted),
      disabled: !ready,
      solid: ready,
    };
  } else if (status === "completed") {
    primary = { title: "View notes", icon: renderChannelIcon("Completed", colors.ink) };
  } else if (status === "missed" && onPrimary) {
    primary = missedAction || { title: "Reschedule", icon: <Ionicons name="refresh" size={16} color={colors.ink} /> };
  }

  const stubTone = ready ? "bg-primary" : mode === "past" ? "bg-rule/40" : "bg-primary-wash";
  const stubText = ready ? "text-white" : mode === "past" ? "text-muted" : "text-primary";

  return (
    <View className="flex-row bg-card rounded-[20px] mb-3 overflow-hidden">
      <View className="flex-1 p-4">
        <View className="flex-row items-center gap-3">
          <Avatar source={photo} size={48} radius={14} />
          <View className="flex-1">
            <Text numberOfLines={1} className="text-base font-semibold text-ink">
              {name}
            </Text>
            <View className="flex-row items-center gap-1.5 mt-0.5">
              {detailIcon}
              <Text numberOfLines={1} className="text-sm text-muted">
                {detail}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row items-center justify-between mt-3">
          <View className="flex-row items-center gap-1.5">
            {renderChannelIcon(channelType, colors.muted)}
            <Text className="text-sm text-muted">{t(channelLabels[channelType] || channelType)}</Text>
          </View>
          {badge && <StatusBadge label={badge} />}
        </View>

        {primary && (
          <View className="flex-row items-center gap-2 mt-3">
            <Pressable
              onPress={onPrimary}
              disabled={primary.disabled}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!primary.disabled }}
              className={`flex-1 h-10 rounded-[10px] flex-row items-center justify-center gap-2 active:opacity-80 ${
                primary.solid ? "bg-primary" : primary.disabled ? "bg-rule/40" : "bg-card border border-rule"
              }`}
            >
              {primary.icon}
              <Text
                className={`text-sm font-semibold ${
                  primary.solid ? "text-white" : primary.disabled ? "text-muted" : "text-ink"
                }`}
              >
                {t(primary.title)}
              </Text>
            </Pressable>
            {mode === "upcoming" && (
              <Pressable
                onPress={onCancel}
                accessibilityRole="button"
                accessibilityLabel={t("Cancel appointment")}
                className="w-10 h-10 rounded-[10px] border border-rule items-center justify-center active:opacity-70"
              >
                <Ionicons name="close" size={18} color={colors.muted} />
              </Pressable>
            )}
          </View>
        )}
      </View>

      <Perforation notchColor={colors.paper} />

      <View className={`w-[88px] items-center justify-center px-2 ${stubTone}`}>
        <Text className={`font-display text-[26px] leading-[30px] tabular-nums ${stubText}`}>{clock}</Text>
        <Text className={`text-xs font-semibold ${stubText}`}>{meridiem}</Text>
        <Text numberOfLines={1} className={`text-xs mt-2 ${stubText}`}>
          {t(getTodayOrTommorow(date))}
        </Text>
      </View>
    </View>
  );
}
