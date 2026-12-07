import AntDesign from "@expo/vector-icons/AntDesign";
import { Pressable, View } from "react-native";
import { colors } from "../../constant/theme";

const MAX_RATING = 5;

export default function RatingStar({ rating, setRating, size = 34 }) {
  return (
    <View className="flex-row items-center gap-2" accessibilityRole="adjustable" accessibilityValue={{ min: 1, max: MAX_RATING, now: rating }}>
      {Array.from({ length: MAX_RATING }, (_, index) => (
        <Pressable
          key={index}
          onPress={() => setRating(index + 1)}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`${index + 1} star${index ? "s" : ""}`}
        >
          <AntDesign name="star" size={size} color={rating >= index + 1 ? colors.star : colors.rule} />
        </Pressable>
      ))}
    </View>
  );
}
