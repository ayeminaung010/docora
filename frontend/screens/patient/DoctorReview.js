import AntDesign from "@expo/vector-icons/AntDesign";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useDoctorReviews } from "../../api/hooks/useConsultations";
import { useAuth } from "../../components/Providers/AuthProvider";
import Avatar from "../../components/UI/Avatar";
import Chip from "../../components/UI/Chip";
import EmptyState from "../../components/UI/EmptyState";
import CustomProgressBar from "../../components/UI/ProgressBar";
import { specialtyIconMap } from "../../constant/data/doctorDetails";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

const Stars = ({ size = 14 }) => (
  <View className="flex-row gap-0.5">
    {Array.from({ length: 5 }, (_, i) => (
      <AntDesign key={i} name="star" size={size} color={colors.star} />
    ))}
  </View>
);

// Opened from a doctor's profile (params: doctorId, doctor) or from the doctor's own home (no params).
export default function DoctorReview({ route }) {
  const { t, formatDate } = useI18n();
  const { user } = useAuth();
  const doctorId = route?.params?.doctorId || user?._id;
  const doctor = route?.params?.doctor || user;
  const Icon = specialtyIconMap[doctor?.specialty];
  const { data, isLoading, isError } = useDoctorReviews(doctorId);

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const total = data?.total || 0;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center gap-3.5">
        <Avatar source={doctor?.profileUrl ? { uri: doctor.profileUrl } : require("../../assets/profile/profile_m.png")} size={56} radius={16} />
        <View>
          <Text className="text-[17px] font-semibold text-ink">{t("Dr. {name}", { name: doctor?.name })}</Text>
          <View className="flex-row items-center gap-1.5 mt-0.5">
            {Icon ? <Icon width={14} height={14} /> : null}
            <Text className="text-sm text-muted">{t(doctor?.specialty)}</Text>
          </View>
        </View>
      </View>

      {isError ? (
        <EmptyState tone="danger" icon="cloud-offline-outline" title="Couldn't load this doctor" body="Check your connection, then try again." />
      ) : total === 0 ? (
        <EmptyState icon="star-outline" title="No reviews yet" />
      ) : (
        <>
          <View className="flex-row items-center gap-6 bg-card rounded-[20px] p-5 mt-5">
            <View className="items-start">
              <Text className="font-display text-[48px] leading-[52px] text-ink tabular-nums">{data.averageRating}</Text>
              <Stars />
              <Text className="text-sm text-muted mt-1.5">{t("{n} reviews", { n: total })}</Text>
            </View>
            <View className="flex-1 gap-2.5">
              {data.distribution.map((row) => (
                <View key={row.stars} className="flex-row items-center gap-2.5">
                  <Text className="w-3 text-sm text-muted tabular-nums">{row.stars}</Text>
                  <CustomProgressBar value={row.count / total} className="flex-1" />
                  <Text className="w-6 text-right text-sm text-muted tabular-nums">{row.count}</Text>
                </View>
              ))}
            </View>
          </View>

          <Text accessibilityRole="header" className="text-[17px] font-semibold text-ink mt-8 mb-3">
            {t("What patients say")}
          </Text>

          {data.reviews.map((review) => (
            <View key={review._id} className="bg-card rounded-[20px] p-4 mb-3">
              <View className="flex-row items-center gap-3">
                <Avatar
                  source={review.patientId?.profileUrl ? { uri: review.patientId.profileUrl } : require("../../assets/profile/patient_m.png")}
                  size={40}
                  radius={12}
                />
                <View className="flex-1">
                  {/* first name only, as the rating screen promises */}
                  <Text className="text-[15px] font-semibold text-ink">{review.patientId?.name?.trim().split(" ")[0]}</Text>
                  <View className="flex-row items-center gap-1 mt-0.5">
                    <AntDesign name="star" size={12} color={colors.star} />
                    <Text className="text-sm text-muted tabular-nums">{review.rating}</Text>
                  </View>
                </View>
                <Text className="text-sm text-faint">{formatDate(review.createdAt)}</Text>
              </View>
              {review.comment ? <Text className="text-[15px] leading-[23px] text-ink mt-3">{review.comment}</Text> : null}
              {review.reviewTags?.length > 0 && (
                <View className="flex-row flex-wrap gap-2 mt-3">
                  {review.reviewTags.map((tag) => (
                    <Chip key={tag} label={tag} />
                  ))}
                </View>
              )}
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}
