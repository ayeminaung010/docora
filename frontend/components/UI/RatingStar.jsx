import AntDesign from "@expo/vector-icons/AntDesign";
import { Pressable, View } from "react-native";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

const MAX_RATING = 5;

export default function RatingStar({ rating, setRating, size = 34 }) {
  const { t } = useI18n();
  return (
    <View className="flex-row items-center gap-2" accessibilityRole="adjustable" accessibilityValue={{ min: 1, max: MAX_RATING, now: rating }}>
      {Array.from({ length: MAX_RATING }, (_, index) => (
        <Pressable
          key={index}
          onPress={() => setRating(index + 1)}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={t(index ? "{n} stars" : "1 star", { n: index + 1 })}
        >
          <AntDesign name="star" size={size} color={rating >= index + 1 ? colors.star : colors.rule} />
        </Pressable>
      ))}
    </View>
  );
}
