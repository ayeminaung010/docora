import Ionicons from "@expo/vector-icons/Ionicons";
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, View } from "react-native";
import Animated, { SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

// Bottom sheet used for every edit form, filter and confirmation.
const BaseModal = ({ visible, onClose, title, subtitle, children }) => {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, justifyContent: "flex-end" }}
      >
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t("Close")}
          className="absolute inset-0 bg-ink/40"
        />
        {/* Reanimated views don't take className, so the styled sheet sits inside. */}
        <Animated.View entering={SlideInDown.duration(260)}>
          <View style={{ paddingBottom: insets.bottom + 16 }} className="bg-background rounded-t-[28px] px-5 pt-3">
          <View className="self-center w-10 h-1 rounded-full bg-rule mb-4" />
          <View className="flex-row items-start justify-between gap-3 mb-5">
            <View className="flex-1">
              <Text accessibilityRole="header" className="font-display text-[22px] text-ink">
                {t(title)}
              </Text>
              {subtitle ? <Text className="text-[15px] text-muted mt-1">{t(subtitle)}</Text> : null}
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={t("Close")}
              className="w-9 h-9 rounded-full bg-card border border-rule items-center justify-center"
            >
              <Ionicons name="close" size={18} color={colors.ink} />
            </Pressable>
          </View>
          {children}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default BaseModal;
