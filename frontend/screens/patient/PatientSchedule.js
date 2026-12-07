import { useMemo, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppointmentPCard from "../../components/Card/AppointmentPCard";
import EmptyState from "../../components/UI/EmptyState";
import SegmentedControl from "../../components/UI/SegmentedControl";
import { appointmentForPatient } from "../../constant/data/appointment";
import { isSessionEnd, timeSortingAscending } from "../../utils/helper";
import { useI18n } from "../../i18n";

const modes = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
];

export default function PatientSchedule({ navigation }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState("upcoming");

  const appointments = useMemo(
    () =>
      timeSortingAscending(
        appointmentForPatient.map((a) => ({ ...a, mode: isSessionEnd(a.date, a.time) ? "past" : "upcoming" }))
      ),
    []
  );
  const visible = useMemo(() => appointments.filter((a) => a.mode === mode), [appointments, mode]);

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
        renderItem={({ item }) => (
          <AppointmentPCard
            drProfile={item.drProfile}
            drName={item.drName}
            specialty={item.specialty}
            date={item.date}
            time={item.time}
            channelType={item.channelType}
            mode={item.mode}
            status={item.status}
            navigation={navigation}
          />
        )}
        ListEmptyComponent={
          mode === "upcoming" ? (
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
