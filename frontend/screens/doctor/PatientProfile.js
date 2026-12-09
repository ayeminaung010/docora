import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { usePatientDetails } from "../../api/hooks/useDoctorData";
import Avatar from "../../components/UI/Avatar";
import EmptyState from "../../components/UI/EmptyState";
import { InfoSection, ProfileEditCard } from "../../components/Card/ProfileEditCard";
import { colors } from "../../constant/theme";
import { t, useI18n } from "../../i18n";

const list = (value) => (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean);
const medLabel = (m) => (typeof m === "string" ? m : [m?.name, m?.amount].filter(Boolean).join(" "));

const Tag = ({ label, alert }) => (
  <View className={`px-2.5 h-7 rounded-[8px] justify-center ${alert ? "bg-danger-wash" : "bg-background"}`}>
    <Text className={`text-sm ${alert ? "text-danger font-semibold" : "text-ink"}`}>{t(label)}</Text>
  </View>
);

export default function PatientProfile({ route }) {
  const { t, formatDate } = useI18n();
  const patientId = route?.params?.patientId;
  const { data: patient, isLoading, isError, error } = usePatientDetails(patientId);

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!patientId || isError || !patient) {
    return (
      <View className="flex-1 bg-background justify-center">
        <EmptyState
          tone="danger"
          icon="person-outline"
          title="Couldn't load this patient"
          body={error?.response?.data?.message || t("Check your connection and try again.")}
        />
      </View>
    );
  }

  const medical = [
    { id: "bloodType", title: "Blood type", items: list(patient.bloodType) },
    { id: "allergies", title: "Allergies", items: list(patient.allergies), alert: true },
    { id: "chronic", title: "Long-term conditions", items: list(patient.chronicConditions) },
    { id: "medications", title: "Current medication", items: list(patient.currentMedications).map(medLabel) },
  ].filter((row) => row.items.length);

  const contact = [
    { id: "email", title: "Email", icon: { name: "mail-outline", library: "Ionicons" }, value: patient.email },
    { id: "phone", title: "Phone", icon: { name: "call-outline", library: "Ionicons" }, value: patient.phoneNumber },
    { id: "address", title: "Address", icon: { name: "home-outline", library: "Ionicons" }, value: patient.address },
  ].filter((row) => row.value);

  const visits = patient.visits || [];
  const photo = patient.profileUrl
    ? { uri: patient.profileUrl }
    : patient.gender === "Male"
    ? require("../../assets/profile/patient_m.png")
    : require("../../assets/profile/patient_f.png");

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center gap-4">
        <Avatar source={photo} size={76} radius={22} />
        <View className="flex-1">
          <Text className="font-display text-[26px] leading-8 text-ink">{patient.name}</Text>
          {(patient.age || patient.gender) && (
            <Text className="text-[15px] text-muted mt-0.5">
              {patient.age
                ? t("{age} years, {gender}", { age: patient.age, gender: t(patient.gender || "") })
                : t(patient.gender)}
            </Text>
          )}
        </View>
      </View>

      {medical.length > 0 && (
        <ProfileEditCard title="Medical details">
          {medical.map((row, i) => (
            <View key={row.id} className={`px-4 py-3.5 ${i ? "border-t border-rule" : ""}`}>
              <Text className="text-[13px] text-muted mb-2">{t(row.title)}</Text>
              <View className="flex-row flex-wrap gap-1.5">
                {row.items.map((item) => (
                  <Tag key={item} label={item} alert={row.alert} />
                ))}
              </View>
            </View>
          ))}
        </ProfileEditCard>
      )}

      {contact.length > 0 && <InfoSection title="Contact details" config={contact} />}

      <Text accessibilityRole="header" className="text-[15px] font-semibold text-ink mt-6 mb-3 px-1">
        {t("Past visits")}
      </Text>
      {visits.length === 0 && <EmptyState icon="document-text-outline" title="No finished visits yet" body="Notes from completed visits will show up here." />}
      {visits.map((visit, i) => {
        const meds = (visit.consultNotes?.medications || []).map(medLabel).filter(Boolean);
        return (
          <View key={visit._id} className="flex-row">
            <View className="items-center w-4 mr-3">
              <View className="w-2.5 h-2.5 rounded-full bg-primary mt-[22px]" />
              {i < visits.length - 1 && <View className="w-px flex-1 bg-rule" />}
            </View>
            <View className="flex-1 bg-card rounded-[16px] p-4 mb-3">
              <Text className="text-sm text-muted">{formatDate(visit.startTime, "full")}</Text>
              {!!visit.healthConcerns?.symptoms && (
                <Text className="text-base font-semibold text-ink mt-1">{visit.healthConcerns.symptoms}</Text>
              )}
              {!!visit.consultNotes?.notes && (
                <Text className="text-[15px] leading-[22px] text-ink mt-1.5">{visit.consultNotes.notes}</Text>
              )}
              {meds.length > 0 && (
                <View className="flex-row flex-wrap items-center gap-1.5 mt-3">
                  <Text className="font-display text-[17px] text-primary mr-0.5">℞</Text>
                  {meds.map((med) => (
                    <Tag key={med} label={med} />
                  ))}
                </View>
              )}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}
