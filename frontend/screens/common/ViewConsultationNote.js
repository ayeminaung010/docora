import { ActivityIndicator, ScrollView, View } from "react-native";
import { useConsultationNote } from "../../api/hooks/useConsultations";
import CustomButton from "../../components/Buttons/CustomButton";
import ConsultationSummaryCard from "../../components/Card/ConsultationSummaryCard";
import { useAuth } from "../../components/Providers/AuthProvider";
import EmptyState from "../../components/UI/EmptyState";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

export default function ViewConsultationNote({ navigation, route }) {
  const { t, formatDate } = useI18n();
  const { user } = useAuth();
  const consultationId = route?.params?.consultationId;
  const { data, isLoading, isError } = useConsultationNote(user?.role, consultationId);

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View className="flex-1 bg-background justify-center">
        <EmptyState tone="danger" icon="cloud-offline-outline" title="Couldn't load the notes" body="Check your connection, then try again." />
      </View>
    );
  }

  const { patient, doctor, consultNotes: notes = {} } = data;
  const consultationData = {
    patient: {
      name: patient?.name,
      details: t("{age} years, {gender}", { age: patient?.age ?? "–", gender: t(patient?.gender) }),
      profile: patient?.profileUrl ? { uri: patient.profileUrl } : require("../../assets/profile/patient_f.png"),
    },
    date: formatDate(data.startTime, "full"),
    notes: notes.notes,
    advice: notes.advice,
    // older records store medications as plain strings
    medications: (notes.medications || []).map((m) => (typeof m === "string" ? { name: m } : m)),
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}>
      <ConsultationSummaryCard consultationData={consultationData} />
      {user?.role === "PATIENT" && data.status === "COMPLETED" && (
        <View className="px-5">
          <CustomButton
            title="Rate your visit"
            onPress={() => navigation.navigate("RateDoctor", { consultationId, doctor })}
          />
        </View>
      )}
    </ScrollView>
  );
}
