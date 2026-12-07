import { ScrollView } from "react-native";
import ConsultationSummaryCard from "../../components/Card/ConsultationSummaryCard";

const consultationData = {
  patient: {
    name: "Sarah James",
    details: "28 years, female",
    profile: require("../../assets/profile/patient_f.png"),
  },
  date: "22 Jul 2025",
  notes: "Persistent cough and mild fever. Lungs clear on auscultation. Likely a viral infection.",
  advice: "Rest, drink plenty of fluids and check your temperature twice a day. Book a follow-up if it isn't better in three days.",
  medications: [
    { name: "Ibuprofen", amount: "200 mg", times: "As needed for fever" },
    { name: "Cough syrup", amount: "10 ml", times: "Three times a day" },
  ],
};

export default function ViewConsultationNote() {
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingTop: 8, paddingBottom: 24 }}>
      <ConsultationSummaryCard consultationData={consultationData} />
    </ScrollView>
  );
}
