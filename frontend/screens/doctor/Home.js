import Ionicons from "@expo/vector-icons/Ionicons";
import { format } from "date-fns";
import { Pressable, ScrollView, Text, View } from "react-native";
import Avatar from "../../components/UI/Avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppointmentDCard from "../../components/Card/AppointmentDCard";
import { useAuth } from "../../components/Providers/AuthProvider";
import { colors } from "../../constant/theme";
import { t, useI18n } from "../../i18n";

// shortcut: sample day until the doctor appointments endpoint is wired in.
const today = [
  { time: "9:00 AM", name: "Sarah James", reason: "General consultation", state: "done" },
  { time: "10:30 AM", name: "William Carter", reason: "Follow-up", state: "done" },
  { time: "4:30 PM", name: "Hayes Jordan", reason: "Routine check-up", state: "next" },
  { time: "5:15 PM", name: "Priya Nair", reason: "Test results", state: "later" },
];
const chatsWaiting = 3;

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const TimelineRow = ({ item, last }) => {
  const done = item.state === "done";
  const next = item.state === "next";
  return (
    <View className="flex-row">
      <Text className={`w-[76px] pt-3.5 text-[15px] tabular-nums ${done ? "text-faint" : "text-ink font-semibold"}`}>{item.time}</Text>
      <View className="items-center w-5">
        <View className={`w-px flex-1 ${item === today[0] ? "bg-transparent" : "bg-rule"}`} style={{ maxHeight: 19 }} />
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
  const left = today.filter((a) => a.state !== "done").length;
  const next = today.find((a) => a.state === "next");

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center gap-3">
        <Avatar source={require("../../assets/profile/profile_m.png")} size={44} radius={14} />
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
      <Pressable onPress={() => navigation.navigate("Chat")} accessibilityRole="link" className="self-start mt-2">
        <Text className="text-[15px] font-semibold text-primary">
          {t(chatsWaiting === 1 ? "1 chat waiting for a reply" : "{n} chats waiting for a reply", { n: chatsWaiting })}
        </Text>
      </Pressable>

      {next && (
        <>
          <Text className="text-[15px] font-semibold text-ink mt-8 mb-3">{t("Up next")}</Text>
          <AppointmentDCard
            patientProfile={require("../../assets/profile/patient_m.png")}
            patientName={next.name}
            patientAge="41"
            patientGender="Male"
            date={format(new Date(), "yyyy-MM-dd")}
            time={next.time}
            channelType="Video"
            mode="upcoming"
            status="waiting"
          />
        </>
      )}

      <View className="flex-row items-baseline justify-between mt-8 mb-3">
        <Text className="text-[15px] font-semibold text-ink">{t("Today")}</Text>
        <Pressable onPress={() => navigation.navigate("Schedule")} hitSlop={8} accessibilityRole="link">
          <Text className="text-[15px] font-semibold text-primary">{t("Full schedule")}</Text>
        </Pressable>
      </View>
      {today.map((item, i) => (
        <TimelineRow key={item.time} item={item} last={i === today.length - 1} />
      ))}

      <View className="bg-card rounded-[20px] overflow-hidden mt-8">
        <ActionRow icon="document-text-outline" label="Patient history" onPress={() => navigation.navigate("PatientProfile")} />
        <ActionRow icon="star-outline" label="Reviews from patients" onPress={() => navigation.navigate("DoctorReview")} last />
      </View>
    </ScrollView>
  );
}
