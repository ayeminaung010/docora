import { specialtyIconMap } from "../../constant/data/doctorDetails";
import { colors } from "../../constant/theme";
import AppointmentSlip from "./AppointmentSlip";

// item: a consultation mapped by toAppointment (api/hooks/useConsultations).
export default function AppointmentPCard({ item, navigation, onCancel }) {
  const doctor = item.person;
  const Icon = specialtyIconMap[doctor?.specialty];

  const handlePrimary = () => {
    if (item.status === "completed") {
      navigation.navigate("ViewConsultationNote", { consultationId: item.id });
    } else if (item.status === "missed") {
      navigation.navigate("TimeSlotSelector", { doctorId: item.doctorId, doctor });
    }
  };

  return (
    <AppointmentSlip
      photo={item.photo || require("../../assets/profile/profile_m.png")}
      name={doctor?.name}
      detail={doctor?.specialty}
      detailIcon={Icon ? <Icon width={14} height={14} color={colors.muted} /> : null}
      date={item.date}
      time={item.time}
      channelType={item.channelType}
      mode={item.mode}
      status={item.status}
      onPrimary={handlePrimary}
      onCancel={() => onCancel(item.id)}
    />
  );
}
