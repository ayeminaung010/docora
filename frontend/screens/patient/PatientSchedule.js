import { useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppointmentPCard from "../../components/Card/AppointmentPCard";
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

export default function PatientSchedule({ navigation }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState("upcoming");
  const { user } = useAuth();
  const { data: visible = [], isLoading, isError, isRefetching, refetch } = useConsultations(user?.role, mode);
  const askToCancel = useCancelConsultation(user?.role);

  return (
    <View style={{ paddingTop: insets.top + 12 }} className="flex-1 bg-background px-5">
      <Text accessibilityRole="header" className="font-display text-[30px] leading-9 text-ink">
        {t("Appointments")}
      </Text>
      <SegmentedControl options={modes} value={mode} onChange={setMode} className="mt-4" />

      <FlatList
        className="mt-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32, flexGrow: 1 }}
        data={visible}
        keyExtractor={(item) => String(item.id)}
        refreshing={isRefetching}
        onRefresh={refetch}
        renderItem={({ item }) => <AppointmentPCard item={item} navigation={navigation} onCancel={askToCancel} />}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : isError ? (
            <EmptyState tone="danger" icon="cloud-offline-outline" title="Couldn't load appointments" body="Check your connection, then try again." />
          ) : mode === "upcoming" ? (
            <EmptyState
              icon="calendar-outline"
              title="Nothing booked"
              body="Find a doctor on the Home tab and pick a time that suits you."
            />
          ) : (
            <EmptyState icon="time-outline" title="No past visits" body="Visits you've finished will show up here." />
          )
        }
      />
    </View>
  );
}
