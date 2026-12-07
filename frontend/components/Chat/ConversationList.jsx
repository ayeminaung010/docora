import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import Avatar from "../UI/Avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constant/theme";
import SearchField from "../Form/SearchField";
import EmptyState from "../UI/EmptyState";
import { useI18n } from "../../i18n";

// Inbox shared by the patient and doctor Chat tabs.
// conversation: { id, name, message, time, isMissedCall, isSeen, profileImage }
const ConversationRow = ({ item, onPress, last }) => {
  const { t } = useI18n();
  const unread = !item.isSeen;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="flex-row items-center gap-3.5 pl-4 bg-card active:bg-primary-wash">
      <Avatar source={item.profileImage} size={48} radius={16} />
      <View className={`flex-1 py-3.5 pr-4 ${last ? "" : "border-b border-rule"}`}>
        <View className="flex-row items-baseline gap-2">
          <Text numberOfLines={1} className={`flex-1 text-base text-ink ${unread ? "font-semibold" : ""}`}>
            {item.name}
          </Text>
          <Text className={`text-sm tabular-nums ${unread ? "text-primary font-semibold" : "text-faint"}`}>{item.time}</Text>
        </View>
        <View className="flex-row items-center gap-1.5 mt-1">
          {item.isMissedCall && <MaterialIcons name="phone-missed" size={16} color={colors.danger} />}
          <Text
            numberOfLines={1}
            className={`flex-1 text-[15px] ${item.isMissedCall ? "text-danger" : unread ? "text-ink" : "text-muted"}`}
          >
            {item.message}
          </Text>
          {unread && !item.isMissedCall && <View accessibilityLabel={t("Unread")} className="w-2 h-2 rounded-full bg-primary" />}
        </View>
      </View>
    </Pressable>
  );
};

export default function ConversationList({ conversations, onOpen }) {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const visible = conversations.filter((c) => c.name.toLowerCase().includes(query));

  return (
    <View style={{ paddingTop: insets.top + 12 }} className="flex-1 bg-background px-5">
      <Text accessibilityRole="header" className="font-display text-[30px] leading-9 text-ink">
        {t("Messages")}
      </Text>
      <SearchField className="mt-4" placeholder="Search by name" value={search} onChangeText={setSearch} />

      <FlatList
        className="mt-4"
        data={visible}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item, index }) => (
          <ConversationRow item={item} last={index === visible.length - 1} onPress={() => onOpen(item)} />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          visible.length
            ? { backgroundColor: colors.card, borderRadius: 20, overflow: "hidden", marginBottom: 32 }
            : { flexGrow: 1 }
        }
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          query ? (
            <EmptyState icon="search-outline" title="No matches" body={t('Nobody called "{name}" in your messages.', { name: search.trim() })} />
          ) : (
            <EmptyState icon="chatbubbles-outline" title="No messages yet" body="Conversations start after a booked visit." />
          )
        }
      />
    </View>
  );
}
