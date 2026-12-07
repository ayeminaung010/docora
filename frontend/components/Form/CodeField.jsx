import { TextInput } from "react-native";
import { colors } from "../../constant/theme";

// Six-digit one-time code input, set large and spaced so each digit reads clearly.
export default function CodeField(props) {
  return (
    <TextInput
      keyboardType="number-pad"
      maxLength={6}
      textContentType="oneTimeCode"
      autoComplete="one-time-code"
      placeholder="000000"
      placeholderTextColor={colors.rule}
      accessibilityLabel="Verification code"
      {...props}
      className="h-16 mb-4 bg-card border border-rule rounded-[16px] text-center text-[28px] tracking-[10px] font-semibold text-ink tabular-nums"
    />
  );
}
