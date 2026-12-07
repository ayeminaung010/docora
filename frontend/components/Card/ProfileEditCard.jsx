import {
  FontAwesome5,
  FontAwesome6,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Pressable, Text, View } from "react-native";
import Avatar from "../UI/Avatar";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";
import LanguageSwitch from "../UI/LanguageSwitch";

const iconLibraries = { MaterialCommunityIcons, FontAwesome5, FontAwesome6, MaterialIcons, Ionicons };

// A titled, grouped panel (iOS inset-grouped style) with an optional Edit action.
export const ProfileEditCard = ({ title, children, onEdit }) => {
  const { t } = useI18n();
  return (
  <View className="w-full mt-6">
    <View className="flex-row items-center justify-between mb-2 px-1">
      <Text accessibilityRole="header" className="text-[15px] font-semibold text-ink">
        {t(title)}
      </Text>
      {onEdit && (
        <Pressable onPress={onEdit} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("Edit {section}", { section: t(title) })}>
          <Text className="text-[15px] font-semibold text-primary">{t("Edit")}</Text>
        </Pressable>
      )}
    </View>
    <View className="bg-card rounded-[20px] overflow-hidden">{children}</View>
  </View>
  );
};

// Photo, name and Edit link at the top of the own-profile screens.
export const ProfileHeader = ({ name, meta, photoUri, uploading, progress, onPhotoPress, onEdit }) => {
  const { t } = useI18n();
  return (
  <View className="flex-row items-center gap-4 mt-5">
    <Pressable onPress={onPhotoPress} disabled={uploading} accessibilityRole="button" accessibilityLabel={t("Change profile photo")}>
      <Avatar source={photoUri ? { uri: photoUri } : require("../../assets/profile/profile_m.png")} size={76} radius={22} />
      {uploading && (
        <View className="absolute inset-0 rounded-[22px] bg-ink/50 items-center justify-center">
          <Text className="text-white text-sm font-semibold tabular-nums">{progress}%</Text>
        </View>
      )}
      <View className="absolute -right-1 -bottom-1 w-7 h-7 rounded-full bg-card border border-rule items-center justify-center">
        <Ionicons name="camera" size={14} color={colors.ink} />
      </View>
    </Pressable>
    <View className="flex-1">
      <Text className="text-[20px] font-semibold text-ink">{name}</Text>
      {meta ? <Text className="text-[15px] text-muted mt-0.5">{meta}</Text> : null}
    </View>
    <Pressable onPress={onEdit} hitSlop={8} accessibilityRole="button" accessibilityLabel={t("Edit profile")}>
      <Text className="text-[15px] font-semibold text-primary">{t("Edit")}</Text>
    </Pressable>
  </View>
  );
};

export const InfoRow = ({ item, last }) => {
  const { t } = useI18n();
  const Icon = iconLibraries[item.icon.library] || Ionicons;
  return (
    <View className="flex-row items-center gap-3.5 pl-4">
      <View className="w-9 h-9 rounded-xl bg-background items-center justify-center">
        <Icon name={item.icon.name} size={17} color={colors.muted} />
      </View>
      <View className={`flex-1 py-3.5 pr-4 ${last ? "" : "border-b border-rule"}`}>
        <Text className="text-[13px] text-muted">{t(item.title)}</Text>
        <Text className="text-base text-ink mt-0.5">{t(item.value)}</Text>
      </View>
    </View>
  );
};

export const InfoSection = ({ title, config, onEdit }) => (
  <ProfileEditCard title={title} onEdit={onEdit}>
    {config.map((item, i) => (
      <InfoRow key={item.id} item={item} last={i === config.length - 1} />
    ))}
  </ProfileEditCard>
);

const settingsOptions = [
  { label: "Change password", icon: "key-outline", route: "ChangePassword" },
  { label: "Two-factor authentication", icon: "lock-closed-outline", route: "PatientProfile" },
  { label: "Privacy policy", icon: "shield-half-outline", route: "PrivacyPolicy" },
  { label: "Log out", icon: "log-out-outline", route: "" },
  { label: "Delete account", icon: "trash-outline", route: "PatientProfile", danger: true },
];

export const SettingCard = ({ onLogoutPress }) => {
  const navigation = useNavigation();
  const { t } = useI18n();

  return (
    <ProfileEditCard title="Account">
      <View className="flex-row items-center gap-3.5 pl-4">
        <View className="w-9 h-9 rounded-xl items-center justify-center bg-background">
          <Ionicons name="language-outline" size={18} color={colors.muted} />
        </View>
        <View className="flex-1 flex-row items-center justify-between py-2.5 pr-3 border-b border-rule">
          <Text className="text-base text-ink">{t("Language")}</Text>
          <LanguageSwitch />
        </View>
      </View>
      {settingsOptions.map((item, index) => (
        <Pressable
          key={item.label}
          onPress={item.route === "" ? onLogoutPress : () => navigation.navigate(item.route)}
          accessibilityRole="button"
          className="flex-row items-center gap-3.5 pl-4 active:bg-background"
        >
          <View className={`w-9 h-9 rounded-xl items-center justify-center ${item.danger ? "bg-danger-wash" : "bg-background"}`}>
            <Ionicons name={item.icon} size={18} color={item.danger ? colors.danger : colors.muted} />
          </View>
          <View
            className={`flex-1 flex-row items-center justify-between py-4 pr-4 ${
              index === settingsOptions.length - 1 ? "" : "border-b border-rule"
            }`}
          >
            <Text className={`text-base ${item.danger ? "text-danger" : "text-ink"}`}>{t(item.label)}</Text>
            {!item.danger && <Ionicons name="chevron-forward" size={18} color={colors.faint} />}
          </View>
        </Pressable>
      ))}
    </ProfileEditCard>
  );
};
