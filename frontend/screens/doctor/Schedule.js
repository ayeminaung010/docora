import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppointmentDCard from "../../components/Card/AppointmentDCard";
import FilterModal from "../../components/modals/FilterModal";
import EmptyState from "../../components/UI/EmptyState";
import SegmentedControl from "../../components/UI/SegmentedControl";
import { appointmentForDoctor } from "../../constant/data/appointment";
import { colors } from "../../constant/theme";
import { isSessionEnd, timeSortingAscending } from "../../utils/helper";
import { useI18n } from "../../i18n";

const modes = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
];

export default function Schedule() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState("upcoming");
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // mode is derived from the clock, so finished visits move to Past on their own.
  const appointments = useMemo(
    () =>
      timeSortingAscending(
        appointmentForDoctor.map((a) => ({ ...a, mode: isSessionEnd(a.date, a.time) ? "past" : "upcoming" }))
      ),
    []
  );
  const visible = useMemo(() => appointments.filter((a) => a.mode === mode), [appointments, mode]);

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
        renderItem={({ item }) => (
          <AppointmentDCard
            patientProfile={item?.patientData?.profile}
            patientName={item?.patientData?.name}
            patientAge={item?.patientData?.age}
            patientGender={item?.patientData?.gender}
            date={item.date}
            time={item.time}
            channelType={item.channelType}
            mode={item.mode}
            status={item.status}
          />
        )}
        ListEmptyComponent={
          mode === "upcoming" ? (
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
