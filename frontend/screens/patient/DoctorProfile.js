import AntDesign from "@expo/vector-icons/AntDesign";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import Avatar from "../../components/UI/Avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFetchDoctorProfile } from "../../api/hooks/usePatientData";
import CustomButton from "../../components/Buttons/CustomButton";
import EmptyState from "../../components/UI/EmptyState";
import { specialtyIconMap } from "../../constant/data/doctorDetails";
import { colors } from "../../constant/theme";
import { t, useI18n } from "../../i18n";

const Row = ({ icon, label, value, last }) => (
  <View className="flex-row items-center gap-3.5 pl-4">
    <View className="w-9 h-9 rounded-xl bg-background items-center justify-center">
      <Ionicons name={icon} size={17} color={colors.muted} />
    </View>
    <View className={`flex-1 flex-row items-center justify-between py-3.5 pr-4 ${last ? "" : "border-b border-rule"}`}>
      <Text className="text-base text-ink flex-1">{t(label)}</Text>
      {value ? <Text className="text-base font-semibold text-ink">{t(value)}</Text> : null}
    </View>
  </View>
);

export default function DoctorProfile({ navigation, route }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { doctorId } = route?.params || {};

  const { data, isLoading, isError, error } = useFetchDoctorProfile(doctorId);
  const doctor = data?.data || data;
  const Icon = specialtyIconMap[doctor?.specialty];
  const name = doctor?.name || doctor?.userId?.name;
  const specialty = doctor?.specialty || doctor?.userId?.specialty;
  const rating = doctor?.averageRating ?? doctor?.userId?.averageRating;

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 bg-background justify-center">
        <EmptyState
          tone="danger"
          icon="cloud-offline-outline"
          title="Couldn't load this doctor"
          body={error?.message || t("Check your connection and try again.")}
        />
      </View>
    );
  }

  const background = [
    doctor?.graduateSchool && { icon: "school-outline", label: doctor.graduateSchool },
    doctor?.workPlace && { icon: "business-outline", label: doctor.workPlace },
  ].filter(Boolean);

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-4">
          <Avatar source={doctor?.profileUrl ? { uri: doctor.profileUrl } : require("../../assets/profile/profile_m.png")} size={88} radius={24} />
          <View className="flex-1">
            <Text className="font-display text-[26px] leading-8 text-ink">{t("Dr. {name}", { name })}</Text>
            <View className="flex-row items-center gap-1.5 mt-1">
              {Icon ? <Icon width={16} height={16} /> : null}
              <Text className="text-[15px] text-muted">{specialty}</Text>
            </View>
          </View>
        </View>

        <Pressable
          onPress={() => navigation.navigate("DoctorReview", { doctorId, doctor })}
          accessibilityRole="link"
          className="flex-row items-center gap-2 self-start mt-4 px-3 h-9 rounded-[10px] bg-card active:opacity-70"
        >
          <AntDesign name="star" size={14} color={colors.star} />
          <Text className="text-[15px] font-semibold text-ink tabular-nums">{rating ?? t("New")}</Text>
          <Text className="text-[15px] text-primary font-semibold">{t("Read reviews")}</Text>
        </Pressable>

        <Text className="text-[15px] font-semibold text-ink mt-7 mb-2">{t("About")}</Text>
        <Text className={`text-base leading-[25px] ${doctor?.aboutText ? "text-ink" : "text-muted"}`}>
          {doctor?.aboutText?.trim() || t("This doctor hasn't written a bio yet.")}
        </Text>

        {background.length > 0 && (
          <>
            <Text className="text-[15px] font-semibold text-ink mt-7 mb-2">{t("Background")}</Text>
            <View className="bg-card rounded-[20px] overflow-hidden">
              {background.map((row, i) => (
                <Row key={row.icon} icon={row.icon} label={row.label} last={i === background.length - 1} />
              ))}
            </View>
          </>
        )}

        <Text className="text-[15px] font-semibold text-ink mt-7 mb-2">{t("Consultation fees")}</Text>
        <View className="bg-card rounded-[20px] overflow-hidden">
          <Row icon="videocam-outline" label="Video consultation" value="Free" />
          <Row icon="chatbubble-outline" label="Chat consultation" value="Free" last />
        </View>
      </ScrollView>

      <View style={{ paddingBottom: insets.bottom + 8 }} className="flex-row gap-3 px-5 pt-3 border-t border-rule bg-background">
        <CustomButton
          variant="secondary"
          title="Message"
          width="flex-1"
          icon={<Ionicons name="chatbubble-outline" size={18} color={colors.ink} />}
        />
        <CustomButton
          title="Book a visit"
          width="flex-1"
          icon={<Ionicons name="calendar-outline" size={18} color="#fff" />}
          onPress={() => navigation.navigate("TimeSlotSelector", { doctor, doctorId })}
        />
      </View>
    </View>
  );
}
