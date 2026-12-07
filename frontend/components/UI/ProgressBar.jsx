import { View } from "react-native";
import { colors } from "../../constant/theme";

// Thin horizontal meter, value in 0..1.
const CustomProgressBar = ({ value, color = colors.primary, multiplier = 1, className = "" }) => (
  <View className={`h-1.5 rounded-full bg-rule/70 overflow-hidden ${className}`}>
    <View
      className="h-full rounded-full"
      style={{ width: `${Math.min(1, value * multiplier) * 100}%`, backgroundColor: color }}
    />
  </View>
);

export default CustomProgressBar;
