import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppointmentDCard from "../../components/Card/AppointmentDCard";
import FilterModal from "../../components/modals/FilterModal";
import EmptyState from "../../components/UI/EmptyState";
import SegmentedControl from "../../components/UI/SegmentedControl";
import { useCancelConsultation, useConsultations } from "../../api/hooks/useConsultations";
import { useAuth } from "../../components/Providers/AuthProvider";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

const modes = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
];

export default function Schedule({ navigation }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState("upcoming");
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const { user } = useAuth();
  const { data: visible = [], isLoading, isError, isRefetching, refetch } = useConsultations(user?.role, mode);
  const askToCancel = useCancelConsultation(user?.role);

  return (
    <View style={{ paddingTop: insets.top + 12 }} className="flex-1 bg-background px-5">
      <View className="flex-row items-center justify-between">
        <Text accessibilityRole="header" className="font-display text-[30px] leading-9 text-ink">
          {t("Appointments")}
        </Text>
        <Pressable
          onPress={() => setFilterModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={t("Filter appointments")}
          className="w-11 h-11 rounded-full bg-card border border-rule items-center justify-center active:opacity-70"
        >
          <Ionicons name="options-outline" size={20} color={colors.ink} />
        </Pressable>
      </View>
      <SegmentedControl options={modes} value={mode} onChange={setMode} className="mt-4" />

      <FlatList
        className="mt-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32, flexGrow: 1 }}
        data={visible}
        keyExtractor={(item) => String(item.id)}
        refreshing={isRefetching}
        onRefresh={refetch}
        renderItem={({ item }) => <AppointmentDCard item={item} navigation={navigation} onCancel={askToCancel} />}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : isError ? (
            <EmptyState tone="danger" icon="cloud-offline-outline" title="Couldn't load appointments" body="Check your connection, then try again." />
          ) : mode === "upcoming" ? (
            <EmptyState icon="calendar-outline" title="No visits booked" body="New bookings from patients will appear here." />
          ) : (
            <EmptyState icon="time-outline" title="No past visits" body="Finished and missed visits will show up here." />
          )
        }
      />

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onSubmit={() => setFilterModalVisible(false)}
      />
    </View>
  );
}
