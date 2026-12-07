import { Text, TouchableOpacity, View } from "react-native";
import { useI18n } from "../../i18n";

const boxByVariant = {
  primary: "bg-primary",
  secondary: "bg-card border border-rule",
  danger: "bg-danger",
};

const labelByVariant = {
  primary: "text-white",
  secondary: "text-ink",
  danger: "text-white",
};

const CustomButton = ({
  icon,
  title,
  onPress,
  disabled,
  width = "w-full",
  variant = "primary",
  className = "",
  textClassName = "",
}) => {
  const { t } = useI18n();
  return (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.85}
    accessibilityRole="button"
    accessibilityState={{ disabled: !!disabled }}
    className={`my-2 h-[52px] px-5 rounded-[14px] items-center justify-center ${width} ${boxByVariant[variant]} ${disabled ? "opacity-40" : ""} ${className}`}
  >
    <View className="flex-row items-center gap-2">
      {icon}
      <Text className={`text-base font-semibold ${labelByVariant[variant]} ${textClassName}`}>
        {t(title)}
      </Text>
    </View>
  </TouchableOpacity>
  );
};

export default CustomButton;
