import Ionicons from "@expo/vector-icons/Ionicons";
import { format } from "date-fns";
import { Pressable, ScrollView, Text, View } from "react-native";
import Avatar from "../../components/UI/Avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useConversations } from "../../api/hooks/useChat";
import { useCancelConsultation, useConsultations } from "../../api/hooks/useConsultations";
import AppointmentDCard from "../../components/Card/AppointmentDCard";
import { useAuth } from "../../components/Providers/AuthProvider";
import { colors } from "../../constant/theme";
import { t, useI18n } from "../../i18n";

const channelLabels = { Chat: "Chat consultation", Video: "Video consultation", Call: "Call consultation" };

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const TimelineRow = ({ item, first, last }) => {
  const done = item.state === "done";
  const next = item.state === "next";
  return (
    <View className="flex-row">
      <Text className={`w-[76px] pt-3.5 text-[15px] tabular-nums ${done ? "text-faint" : "text-ink font-semibold"}`}>{item.time}</Text>
      <View className="items-center w-5">
        <View className={`w-px flex-1 ${first ? "bg-transparent" : "bg-rule"}`} style={{ maxHeight: 19 }} />
        <View className={`w-2.5 h-2.5 rounded-full ${next ? "bg-primary" : done ? "bg-faint" : "border-2 border-faint bg-background"}`} />
        <View className={`w-px flex-1 ${last ? "bg-transparent" : "bg-rule"}`} />
      </View>
      <View className={`flex-1 ml-3 mb-2 px-4 py-3 rounded-[14px] ${next ? "bg-primary-wash" : "bg-card"}`}>
        <Text className={`text-base font-semibold ${done ? "text-muted" : "text-ink"}`}>{item.name}</Text>
        <Text className="text-sm text-muted mt-0.5">{done ? t("{reason}, finished", { reason: item.reason }) : item.reason}</Text>
      </View>
    </View>
  );
};

const ActionRow = ({ icon, label, onPress, last }) => (
  <Pressable onPress={onPress} accessibilityRole="button" className="flex-row items-center gap-3.5 pl-4 active:bg-background">
    <View className="w-9 h-9 rounded-xl bg-background items-center justify-center">
      <Ionicons name={icon} size={18} color={colors.muted} />
    </View>
    <View className={`flex-1 flex-row items-center justify-between py-4 pr-4 ${last ? "" : "border-b border-rule"}`}>
      <Text className="text-base text-ink">{t(label)}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.faint} />
    </View>
  </Pressable>
);

export default function HomeScreen({ navigation }) {
  const { t, formatDate } = useI18n();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const todayKey = format(new Date(), "yyyy-MM-dd");
  const { data: upcoming = [] } = useConsultations(user?.role, "upcoming");
  const { data: past = [] } = useConsultations(user?.role, "past");
  const askToCancel = useCancelConsultation(user?.role);
  const { data: chats = [] } = useConversations();
  const chatsWaiting = chats.filter((c) => c.unread).length;

  // Past comes newest first, so reverse it to keep the day in clock order.
  const next = upcoming.find((a) => a.date === todayKey);
  const today = [
    ...past.filter((a) => a.date === todayKey && a.status !== "cancelled").reverse(),
    ...upcoming.filter((a) => a.date === todayKey),
  ].map((a) => ({
    id: a.id,
    time: a.time,
    name: a.person?.name,
    reason: a.healthConcerns?.symptoms || t(channelLabels[a.channelType] || "Video consultation"),
    state: a.mode === "past" ? "done" : a === next ? "next" : "later",
  }));
  const left = today.filter((a) => a.state !== "done").length;
  const recentPatientId = (next || upcoming[0] || past[0])?.patientId;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center gap-3">
        <Avatar source={user?.profileUrl ? { uri: user.profileUrl } : require("../../assets/profile/profile_m.png")} size={44} radius={14} />
        <View className="flex-1">
          <Text className="text-sm text-muted">{t(greeting())}</Text>
          <Text className="text-[17px] font-semibold text-ink">{t("Dr. {name}", { name: user?.name || t("John Smith") })}</Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate("Notifications")}
          accessibilityRole="button"
          accessibilityLabel={t("Notifications")}
          className="w-11 h-11 rounded-full bg-card border border-rule items-center justify-center active:opacity-70"
        >
          <Ionicons name="notifications-outline" size={20} color={colors.ink} />
        </Pressable>
      </View>

      <Text className="text-[15px] text-muted mt-7">{formatDate(new Date(), "long")}</Text>
      <Text accessibilityRole="header" className="font-display text-[30px] leading-[38px] text-ink mt-1">
        {t("{n} visits today, {left} still to go.", { n: today.length, left })}
      </Text>
      {chatsWaiting > 0 && (
        <Pressable onPress={() => navigation.navigate("Chat")} accessibilityRole="link" className="self-start mt-2">
          <Text className="text-[15px] font-semibold text-primary">
            {t(chatsWaiting === 1 ? "1 chat waiting for a reply" : "{n} chats waiting for a reply", { n: chatsWaiting })}
          </Text>
        </Pressable>
      )}

      {next && (
        <>
          <Text className="text-[15px] font-semibold text-ink mt-8 mb-3">{t("Up next")}</Text>
          <AppointmentDCard item={next} navigation={navigation} onCancel={askToCancel} />
        </>
      )}

      <View className="flex-row items-baseline justify-between mt-8 mb-3">
        <Text className="text-[15px] font-semibold text-ink">{t("Today")}</Text>
        <Pressable onPress={() => navigation.navigate("Schedule")} hitSlop={8} accessibilityRole="link">
          <Text className="text-[15px] font-semibold text-primary">{t("Full schedule")}</Text>
        </Pressable>
      </View>
      {today.map((item, i) => (
        <TimelineRow key={item.id} item={item} first={i === 0} last={i === today.length - 1} />
      ))}

      <View className="bg-card rounded-[20px] overflow-hidden mt-8">
        {recentPatientId && (
          <ActionRow
            icon="document-text-outline"
            label="Patient history"
            onPress={() => navigation.navigate("PatientProfile", { patientId: String(recentPatientId) })}
          />
        )}
        <ActionRow icon="star-outline" label="Reviews from patients" onPress={() => navigation.navigate("DoctorReview")} last />
      </View>
    </ScrollView>
  );
}
