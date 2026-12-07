import AppointmentSlip from "./AppointmentSlip";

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
  return (
    <AppointmentSlip
      photo={patientProfile}
      name={patientName}
      detail={`${patientAge} years, ${patientGender}`}
      date={date}
      time={time}
      channelType={channelType}
      mode={mode}
      status={status}
    />
  );
}
