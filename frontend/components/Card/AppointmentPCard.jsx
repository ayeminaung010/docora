import { specialtyIconMap } from "../../constant/data/doctorDetails";
import { colors } from "../../constant/theme";
import AppointmentSlip from "./AppointmentSlip";

export default function AppointmentPCard({
  drProfile,
  drName,
  specialty,
  date,
  time,
  channelType,
  mode,
  status,
  navigation,
}) {
  const Icon = specialtyIconMap[specialty];

  const handlePrimary = () => {
    if (mode === "past" && status === "completed") {
      navigation.navigate("ViewConsultationNote");
    } else if (mode === "past" && status === "missed") {
      navigation.navigate("TimeSlotSelector", {
        drProfile: { drProfile, drName, specialty, date, time, channelType },
      });
    }
  };

  return (
    <AppointmentSlip
      photo={drProfile}
      name={drName}
      detail={specialty}
      detailIcon={Icon ? <Icon width={14} height={14} color={colors.muted} /> : null}
      date={date}
      time={time}
      channelType={channelType}
      mode={mode}
      status={status}
      onPrimary={handlePrimary}
    />
  );
}
