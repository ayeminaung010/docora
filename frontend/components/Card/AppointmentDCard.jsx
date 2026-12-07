import AppointmentSlip from "./AppointmentSlip";
import { useI18n } from "../../i18n";

export default function AppointmentDCard({
  patientProfile,
  patientName,
  patientAge,
  patientGender,
  date,
  time,
  channelType,
  mode,
  status,
}) {
  const { t } = useI18n();
  return (
    <AppointmentSlip
      photo={patientProfile}
      name={patientName}
      detail={t("{age} years, {gender}", { age: patientAge, gender: t(patientGender) })}
      date={date}
      time={time}
      channelType={channelType}
      mode={mode}
      status={status}
    />
  );
}
