import { Text, View } from "react-native";
import Avatar from "../UI/Avatar";
import { useI18n } from "../../i18n";

const Section = ({ title, children }) => {
  const { t } = useI18n();
  return (
    <View className="px-5 py-4 border-t border-rule">
      <Text className="text-[13px] font-semibold text-muted mb-2">{t(title)}</Text>
      {children}
    </View>
  );
};

// Read-only consultation note, laid out like a prescription sheet.
export default function ConsultationSummaryCard({ consultationData }) {
  const { patient, date, notes, advice, medications } = consultationData;

  return (
    <View className="bg-card rounded-[20px] mx-5 mb-6 overflow-hidden">
      <View className="flex-row items-center gap-3.5 px-5 py-5">
        <Avatar source={patient.profile} size={56} radius={16} />
        <View className="flex-1">
          <Text className="font-display text-[22px] text-ink">{patient.name}</Text>
          <Text className="text-sm text-muted mt-0.5">{patient.details}</Text>
        </View>
        <Text className="text-sm text-muted">{date}</Text>
      </View>

      <Section title="Findings">
        <Text className="text-base leading-6 text-ink">{notes}</Text>
      </Section>

      {medications && medications.length > 0 && (
        <Section title="Prescription">
          {medications.map((med, index) => (
            <View
              key={index}
              className={`flex-row items-baseline gap-3 py-2.5 ${index ? "border-t border-rule" : ""}`}
            >
              <Text className="text-lg text-primary">℞</Text>
              <View className="flex-1">
                <Text className="text-base font-semibold text-ink">
                  {med.name} <Text className="font-normal text-muted">{med.amount}</Text>
                </Text>
                <Text className="text-sm text-muted mt-0.5">{med.times}</Text>
              </View>
            </View>
          ))}
        </Section>
      )}

      {advice && advice.trim() !== "" && (
        <Section title="Advice">
          <Text className="text-base leading-6 text-ink">{advice}</Text>
        </Section>
      )}
    </View>
  );
}
