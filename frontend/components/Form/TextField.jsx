import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

// Labelled input used across auth, forms and edit sheets.
// `secure` adds a show/hide toggle; `error` replaces `hint` and turns the border red.
export default function TextField({
  label,
  hint,
  error,
  secure = false,
  multiline = false,
  className = "",
  onFocus,
  onBlur,
  ...inputProps
}) {
  const { t } = useI18n();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const border = error ? "border-danger" : focused ? "border-primary" : "border-rule";

  return (
    <View className={`w-full mb-4 ${className}`}>
      {label ? <Text className="text-sm font-semibold text-ink mb-2">{t(label)}</Text> : null}
      <View className={`flex-row items-start bg-card rounded-[14px] border ${border}`}>
        <TextInput
          {...inputProps}
          placeholder={t(inputProps.placeholder)}
          multiline={multiline}
          secureTextEntry={secure && hidden}
          placeholderTextColor={colors.faint}
          textAlignVertical={multiline ? "top" : "center"}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className={`flex-1 px-4 text-base text-ink ${multiline ? "min-h-[120px] py-3.5" : "h-[52px]"}`}
        />
        {secure && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t(hidden ? "Show password" : "Hide password")}
            className="h-[52px] px-4 justify-center"
          >
            <Ionicons name={hidden ? "eye-outline" : "eye-off-outline"} size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {error ? (
        <Text className="text-sm text-danger mt-1.5">{t(error)}</Text>
      ) : hint ? (
        <Text className="text-sm text-muted mt-1.5">{t(hint)}</Text>
      ) : null}
    </View>
  );
}
