import { useMemo } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { useMarkAllNotificationsRead, useNotifications } from "../../api/hooks/useNotifications";
import NotificationCard from "../../components/Card/NotificationCard";
import EmptyState from "../../components/UI/EmptyState";
import { CustomHeader } from "../../components/UI/Header";
import { colors } from "../../constant/theme";
import { notiSorting } from "../../utils/helper";
import { useI18n } from "../../i18n";

export default function Notifications({ navigation }) {
  const { t } = useI18n();
  const { data: items = [], isLoading, isError } = useNotifications();
  const { mutate: markAllRead } = useMarkAllNotificationsRead();
  const sorted = useMemo(() => notiSorting(items), [items]);
  const unread = items.some((n) => !n.isRead);

  return (
    <View className="flex-1 bg-background">
      <CustomHeader
        title="Notifications"
        navigation={navigation}
        right={
          <Pressable onPress={() => markAllRead()} disabled={!unread} hitSlop={8} accessibilityRole="button">
            <Text className={`text-[15px] font-semibold ${unread ? "text-primary" : "text-faint"}`}>{t("Mark all read")}</Text>
          </Pressable>
        }
      />
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <NotificationCard noti={item} />}
        showsVerticalScrollIndicator={false}
        className="px-5 mt-2"
        contentContainerStyle={
          sorted.length ? { backgroundColor: colors.card, borderRadius: 20, overflow: "hidden", marginBottom: 32 } : { flexGrow: 1 }
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} className="mt-10" />
          ) : isError ? (
            <EmptyState tone="danger" icon="cloud-offline-outline" title="Couldn't load notifications" body="Check your connection and try again." />
          ) : (
            <EmptyState icon="notifications-outline" title="You're all caught up" body="Booking updates and messages will show up here." />
          )
        }
      />
    </View>
  );
}
