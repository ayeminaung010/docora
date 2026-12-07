import AntDesign from "@expo/vector-icons/AntDesign";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import Avatar from "../../components/UI/Avatar";
import Chip from "../../components/UI/Chip";
import CustomProgressBar from "../../components/UI/ProgressBar";
import { Cardiologist } from "../../constant/data/doctorDetails";
import { colors } from "../../constant/theme";
import { t, useI18n } from "../../i18n";

const reviewsData = [
  {
    id: 1,
    name: "Michael R",
    rating: "5.0",
    timeAgo: "2 days ago",
    profileImage: require("../../assets/profile/patient_m.png"),
    review:
      "Dr. Carter was calm and thorough. I felt heard, and every step of the diagnosis was explained. I left knowing exactly what the treatment plan was.",
    tags: ["Good listener", "Explained clearly"],
  },
  {
    id: 2,
    name: "Sophia J",
    rating: "4.9",
    timeAgo: "4 days ago",
    profileImage: require("../../assets/profile/patient_f.png"),
    review:
      "Answered every question without rushing, and the follow-up instructions were clear. Booking was easy too.",
    tags: ["On time", "Helpful advice"],
  },
  {
    id: 3,
    name: "Robert C",
    rating: "4.8",
    timeAgo: "2 weeks ago",
    profileImage: require("../../assets/profile/patient_m.png"),
    review:
      "Took time to explain my blood pressure readings and gave me two options instead of one. Started right on time.",
    tags: ["Good listener", "On time"],
  },
];

const distribution = [
  { stars: 5, share: 0.7, count: 95 },
  { stars: 4, share: 0.4, count: 25 },
  { stars: 3, share: 0.2, count: 5 },
  { stars: 2, share: 0.1, count: 2 },
];

const Stars = ({ size = 14 }) => (
  <View className="flex-row gap-0.5">
    {Array.from({ length: 5 }, (_, i) => (
      <AntDesign key={i} name="star" size={size} color={colors.star} />
    ))}
  </View>
);

export default function DoctorReview() {
  const { t } = useI18n();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center gap-3.5">
        <Avatar source={require("../../assets/profile/profile_m.png")} size={56} radius={16} />
        <View>
          <Text className="text-[17px] font-semibold text-ink">{t("Dr. Ethan Carter")}</Text>
          <View className="flex-row items-center gap-1.5 mt-0.5">
            <Cardiologist width={14} height={14} />
            <Text className="text-sm text-muted">{t("Cardiologist")}</Text>
          </View>
        </View>
      </View>

      <View className="flex-row items-center gap-6 bg-card rounded-[20px] p-5 mt-5">
        <View className="items-start">
          <Text className="font-display text-[48px] leading-[52px] text-ink tabular-nums">4.8</Text>
          <Stars />
          <Text className="text-sm text-muted mt-1.5">{t("{n} reviews", { n: 150 })}</Text>
        </View>
        <View className="flex-1 gap-2.5">
          {distribution.map((row) => (
            <View key={row.stars} className="flex-row items-center gap-2.5">
              <Text className="w-3 text-sm text-muted tabular-nums">{row.stars}</Text>
              <CustomProgressBar value={row.share} className="flex-1" />
              <Text className="w-6 text-right text-sm text-muted tabular-nums">{row.count}</Text>
            </View>
          ))}
        </View>
      </View>

      <Text accessibilityRole="header" className="text-[17px] font-semibold text-ink mt-8 mb-3">
        {t("What patients say")}
      </Text>

      {reviewsData.map((review) => (
        <View key={review.id} className="bg-card rounded-[20px] p-4 mb-3">
          <View className="flex-row items-center gap-3">
            <Avatar source={review.profileImage} size={40} radius={12} className="" />
            <View className="flex-1">
              <Text className="text-[15px] font-semibold text-ink">{review.name}</Text>
              <View className="flex-row items-center gap-1 mt-0.5">
                <AntDesign name="star" size={12} color={colors.star} />
                <Text className="text-sm text-muted tabular-nums">{review.rating}</Text>
              </View>
            </View>
            <Text className="text-sm text-faint">{review.timeAgo}</Text>
          </View>
          <Text className="text-[15px] leading-[23px] text-ink mt-3">{review.review}</Text>
          <View className="flex-row flex-wrap gap-2 mt-3">
            {review.tags.map((tag) => (
              <Chip key={tag} label={tag} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
