import { Pressable, Text, View } from "react-native";
import { convertApiTimeToDisplayTime } from "../../utils/helper";
import { useI18n } from "../../i18n";

function isSameStartTime(startTime1, startTime2) {
  if (!startTime1 || !startTime2) return false;
  return new Date(startTime1).getTime() === new Date(startTime2).getTime();
}

export default function TimeSelection({ title, timeSlots, handleTime, selectedTime }) {
  const { t } = useI18n();
  const allSlotsDisabled = timeSlots?.every((slot) => slot?.disabled);
  if (allSlotsDisabled) return null;

  return (
    <View className="mb-6">
      <Text className="text-[15px] font-semibold text-muted mb-3">{t(title)}</Text>
      <View className="flex-row flex-wrap gap-2">
        {timeSlots?.map((time) => {
          if (time?.disabled) return null;
          const selected = isSameStartTime(selectedTime, time?.startTime);
          const label = convertApiTimeToDisplayTime(time?.startTime);
          return (
            <Pressable
              key={time?.startTime}
              onPress={() => !time.isBooked && handleTime(time)}
              disabled={time.isBooked}
              accessibilityRole="button"
              accessibilityLabel={time.isBooked ? t("{time}, booked", { time: label }) : label}
              accessibilityState={{ selected, disabled: !!time.isBooked }}
              className={`w-[31.5%] h-11 rounded-[10px] items-center justify-center border ${
                selected ? "bg-primary border-primary" : time.isBooked ? "bg-rule/40 border-transparent" : "bg-card border-rule"
              }`}
            >
              <Text
                className={`text-[15px] tabular-nums ${
                  selected ? "text-white font-semibold" : time.isBooked ? "text-faint line-through" : "text-ink"
                }`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
