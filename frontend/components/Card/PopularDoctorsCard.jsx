import AntDesign from "@expo/vector-icons/AntDesign";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { Pressable, Text, View } from "react-native";
import Avatar from "../UI/Avatar";
import { specialtyIconMap } from "../../constant/data/doctorDetails";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

const formatRating = (rating) => (typeof rating === "number" ? rating.toFixed(1) : rating);

export default function PopularDoctorsCard({ item, doctorId = item?.userId?._id }) {
  const Icon = specialtyIconMap[item?.specialty];
  const navigation = useNavigation();
  const { t } = useI18n();

  return (
    <Pressable
      onPress={() => navigation.navigate("DoctorProfile", { doctorId })}
      accessibilityRole="button"
      accessibilityLabel={`${item?.name}, ${t(item?.specialty)}`}
      className="flex-row items-center gap-3.5 bg-card rounded-[18px] p-3.5 mb-2.5 active:opacity-80"
    >
      <Avatar source={item?.profileUrl ? { uri: item.profileUrl } : require("../../assets/profile/profile_m.png")} size={56} radius={16} />
      <View className="flex-1">
        <Text numberOfLines={1} className="text-base font-semibold text-ink">
          {item?.name}
        </Text>
        <View className="flex-row items-center gap-1.5 mt-1">
          {Icon ? <Icon width={14} height={14} /> : null}
          <Text numberOfLines={1} className="text-sm text-muted">
            {t(item?.specialty)}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-1">
        <AntDesign name="star" size={13} color={colors.star} />
        <Text className="text-sm font-semibold text-ink tabular-nums">{formatRating(item?.averageRating)}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.faint} />
    </Pressable>
  );
}

// Placeholder rows shown while a doctor list loads.
export function DoctorListSkeleton({ rows = 3 }) {
  return Array.from({ length: rows }, (_, i) => (
    <View key={i} className="flex-row items-center gap-3.5 bg-card rounded-[18px] p-3.5 mb-2.5">
      <View className="w-14 h-14 rounded-2xl bg-rule/60" />
      <View className="flex-1 gap-2">
        <View className="h-3.5 w-3/5 rounded bg-rule/60" />
        <View className="h-3 w-2/5 rounded bg-rule/60" />
      </View>
    </View>
  ));
}
