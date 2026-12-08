import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFetchDoctorSchedule } from "../../api/hooks/useSchedule";
import CustomButton from "../../components/Buttons/CustomButton";
import ModalChannel from "../../components/modals/ModalChannel";
import EmptyState from "../../components/UI/EmptyState";
import TimeSelection from "../../components/UI/TimeSelection";
import { allTimeSlots } from "../../constant/data/timeSlot";
import { colors } from "../../constant/theme";
import { convertApiTimeToDisplayTime, formatTimeRange, getTimeSlotsForDate, getUpcomingDays } from "../../utils/helper";
import { useI18n } from "../../i18n";

export default function TimeSlotSelector({ route }) {
  const { t, formatDate } = useI18n();
  const insets = useSafeAreaInsets();
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [upComingDays, setUpComingDays] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const isValid = selectedTime && selectedDate;

  const { doctor, doctorId } = route?.params || {};
  const { data: schedule, isError } = useFetchDoctorSchedule(doctorId);
  const [timeSlots, setTimeSlots] = useState(allTimeSlots);
  const scheduleData = schedule?.data;

  useEffect(() => {
    const dateArr = scheduleData?.map((item) => item.date);
    const days = getUpcomingDays(dateArr);
    setUpComingDays(days);
    if (days && days.length > 0) setSelectedDate(days[0]);
  }, [scheduleData]);

  useEffect(() => {
    if (selectedDate && scheduleData) {
      setTimeSlots(getTimeSlotsForDate(scheduleData, selectedDate));
      setSelectedTime(null);
    }
  }, [selectedDate, scheduleData]);

  const handleTime = (slot) => {
    if (!slot?.startTime || slot.disabled || slot.isBooked) return;
    setSelectedTime(slot.startTime);
  };

  const handleDateChange = (day) => {
    setSelectedDate(day);
    setSelectedTime(null);
  };

  const confirmHandler = () => {
    if (!isValid) return;
    setSelectedChannel(null);
    setModalVisible(true);
  };

  if (isError) {
    return (
      <View className="flex-1 bg-background justify-center">
        <EmptyState tone="danger" icon="cloud-offline-outline" title="Couldn't load the schedule" body="Check your connection and try again." />
      </View>
    );
  }

  if (!scheduleData) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (upComingDays.length === 0) {
    return (
      <View className="flex-1 bg-background justify-center">
        <EmptyState
          icon="calendar-clear-outline"
          title="No open days yet"
          body="This doctor hasn't published any times. Check back later or pick another doctor."
        />
      </View>
    );
  }

  const noSlots = Object.values(timeSlots).every((slots) => slots.every((slot) => slot.disabled && !slot.available));
  const startLabel = selectedTime ? convertApiTimeToDisplayTime(selectedTime) : null;

  return (
    <View className="flex-1 bg-background">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {upComingDays.map((day) => {
            if (day?.disabled) return null;
            const selected = selectedDate?.id === day?.id;
            return (
              <Pressable
                key={day?.id}
                onPress={() => handleDateChange(day)}
                accessibilityRole="button"
                accessibilityLabel={formatDate(day?.date, "long")}
                accessibilityState={{ selected }}
                className={`w-[60px] py-3 rounded-[16px] items-center border ${
                  selected ? "bg-primary border-primary" : "bg-card border-rule"
                }`}
              >
                <Text className={`text-[13px] ${selected ? "text-white/80" : "text-muted"}`}>{formatDate(day?.date, "{wd}")}</Text>
                <Text className={`font-display text-[24px] leading-[30px] tabular-nums ${selected ? "text-white" : "text-ink"}`}>
                  {new Date(day?.date).getDate()}
                </Text>
                <Text className={`text-[13px] ${selected ? "text-white/80" : "text-muted"}`}>{formatDate(day?.date, "{mon}")}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="px-5 mt-7">
          {noSlots ? (
            <EmptyState icon="time-outline" title="Fully booked" body="Every slot on this day is taken. Try another day." />
          ) : (
            Object.keys(timeSlots).map((period) => {
              const visible = timeSlots[period].filter((slot) => !slot.disabled || slot.isBooked);
              if (visible.length === 0) return null;
              return (
                <TimeSelection
                  key={period}
                  title={period}
                  timeSlots={timeSlots[period]}
                  handleTime={handleTime}
                  selectedTime={selectedTime}
                />
              );
            })
          )}
        </View>
      </ScrollView>

      <View
        style={{ paddingBottom: insets.bottom + 8 }}
        className="flex-row items-center gap-4 px-5 pt-3 border-t border-rule bg-background"
      >
        <View className="flex-1">
          <Text className="text-sm text-muted">
            {selectedDate ? formatDate(selectedDate.date, "long") : t("Pick a day")}
          </Text>
          <Text className={`text-[17px] font-semibold tabular-nums mt-0.5 ${startLabel ? "text-ink" : "text-faint"}`}>
            {startLabel ? formatTimeRange(startLabel) : t("No time picked")}
          </Text>
        </View>
        <CustomButton title="Continue" width="w-[140px]" onPress={confirmHandler} disabled={!isValid} />
      </View>

      <ModalChannel
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        selectedChannel={selectedChannel}
        setSelectedChannel={setSelectedChannel}
        doctorProfile={{ ...doctor, _id: doctorId }}
      />
    </View>
  );
}
