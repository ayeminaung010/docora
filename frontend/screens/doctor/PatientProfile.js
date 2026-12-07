import { ScrollView, Text, View } from "react-native";
import Avatar from "../../components/UI/Avatar";
import { InfoSection, ProfileEditCard } from "../../components/Card/ProfileEditCard";
import { t, useI18n } from "../../i18n";

const contact = [
  { id: "email", title: "Email", icon: { name: "mail-outline", library: "Ionicons" }, value: "sarahjames@gmail.com" },
  { id: "phone", title: "Phone", icon: { name: "call-outline", library: "Ionicons" }, value: "+1 438 329 1292" },
  { id: "address", title: "Address", icon: { name: "home-outline", library: "Ionicons" }, value: "124 Angel Street, Québec, Canada" },
];

const medical = [
  { id: "bloodType", title: "Blood type", items: ["O+"] },
  { id: "allergies", title: "Allergies", items: ["Penicillin", "Aspirin"], alert: true },
  { id: "chronic", title: "Long-term conditions", items: ["Hypertension", "Type 2 diabetes"] },
  { id: "medications", title: "Current medication", items: ["Metformin 500 mg", "Lisinopril 10 mg"] },
];

const visits = [
  { date: "20 July 2025", reason: "Chest pain, shortness of breath", notes: "ECG normal. Advised rest for a week.", meds: ["Aspirin 81 mg"] },
  { date: "8 December 2024", reason: "Fever, fatigue, body aches", notes: "Viral infection. Rest and fluids.", meds: ["Ibuprofen 400 mg", "Vitamin C"] },
  { date: "20 October 2024", reason: "Annual check-up", notes: "Vitals normal. Continue current medication.", meds: [] },
];

const Tag = ({ label, alert }) => (
  <View className={`px-2.5 h-7 rounded-[8px] justify-center ${alert ? "bg-danger-wash" : "bg-background"}`}>
    <Text className={`text-sm ${alert ? "text-danger font-semibold" : "text-ink"}`}>{t(label)}</Text>
  </View>
);

export default function PatientProfile() {
  const { t } = useI18n();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center gap-4">
        <Avatar source={require("../../assets/profile/patient_f.png")} size={76} radius={22} />
        <View>
          <Text className="font-display text-[26px] leading-8 text-ink">Sarah James</Text>
          <Text className="text-[15px] text-muted mt-0.5">{t("{age} years, {gender}", { age: 22, gender: t("Female") })}</Text>
        </View>
      </View>

      <ProfileEditCard title="Medical details">
        {medical.map((row, i) => (
          <View key={row.id} className={`px-4 py-3.5 ${i ? "border-t border-rule" : ""}`}>
            <Text className="text-[13px] text-muted mb-2">{row.title}</Text>
            <View className="flex-row flex-wrap gap-1.5">
              {row.items.map((item) => (
                <Tag key={item} label={item} alert={row.alert} />
              ))}
            </View>
          </View>
        ))}
      </ProfileEditCard>

      <InfoSection title="Contact details" config={contact} />

      <Text accessibilityRole="header" className="text-[15px] font-semibold text-ink mt-6 mb-3 px-1">
        {t("Past visits")}
      </Text>
      {visits.map((visit, i) => (
        <View key={visit.date} className="flex-row">
          <View className="items-center w-4 mr-3">
            <View className="w-2.5 h-2.5 rounded-full bg-primary mt-[22px]" />
            {i < visits.length - 1 && <View className="w-px flex-1 bg-rule" />}
          </View>
          <View className="flex-1 bg-card rounded-[16px] p-4 mb-3">
            <Text className="text-sm text-muted">{visit.date}</Text>
            <Text className="text-base font-semibold text-ink mt-1">{visit.reason}</Text>
            <Text className="text-[15px] leading-[22px] text-ink mt-1.5">{visit.notes}</Text>
            {visit.meds.length > 0 && (
              <View className="flex-row flex-wrap items-center gap-1.5 mt-3">
                <Text className="font-display text-[17px] text-primary mr-0.5">℞</Text>
                {visit.meds.map((med) => (
                  <Tag key={med} label={med} />
                ))}
              </View>
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
