import Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "../../constant/theme";
import AppointmentSlip from "./AppointmentSlip";
import { useI18n } from "../../i18n";

const writeNotes = { title: "Write notes", icon: <Ionicons name="create-outline" size={16} color={colors.ink} /> };

// item: a consultation mapped by toAppointment (api/hooks/useConsultations).
export default function AppointmentDCard({ item, navigation, onCancel }) {
  const { t } = useI18n();
  const patient = item.person;

  // A visit whose slot is over still needs the doctor's notes; saving them completes it.
  const handlePrimary = () => {
    if (item.status === "completed") {
      navigation.navigate("ViewConsultationNote", { consultationId: item.id });
    } else if (item.status === "missed") {
      navigation.navigate("ConsultationNotes", { appointment: item });
    }
  };

  return (
    <AppointmentSlip
      photo={item.photo || require("../../assets/profile/patient_f.png")}
      name={patient?.name}
      detail={t("{age} years, {gender}", { age: patient?.age ?? "–", gender: t(patient?.gender) })}
      date={item.date}
      time={item.time}
      channelType={item.channelType}
      mode={item.mode}
      status={item.status}
      onPrimary={handlePrimary}
      onCancel={() => onCancel(item.id)}
      missedAction={writeNotes}
    />
  );
}
