import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import Avatar from "../../components/UI/Avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CustomButton from "../../components/Buttons/CustomButton";
import MedicationInput from "../../components/Form/MedicationInput";
import TextField from "../../components/Form/TextField";
import { useI18n } from "../../i18n";

export default function ConsultationNotes({ navigation }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [diagnosis, setDiagnosis] = React.useState([]);
  const [note, setNote] = React.useState("");
  const [advice, setAdvice] = React.useState("");
  const [medicationRadioValue, setMedicationRadioValue] = React.useState("No");

  const shouldDisableConfirm = note.trim() === "" || (medicationRadioValue === "Yes" && diagnosis.length === 0);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      style={{ flex: 1 }}
      className="bg-background"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-3.5 bg-card rounded-[20px] p-4">
          <Avatar source={require("../../assets/profile/patient_f.png")} size={48} radius={16} />
          <View className="flex-1">
            <Text className="text-[17px] font-semibold text-ink">Sarah James</Text>
            <Text className="text-sm text-muted mt-0.5">{t("{age} years, {gender}", { age: 28, gender: t("Female") })}</Text>
          </View>
        </View>

        <Text className="text-[15px] leading-[22px] text-muted mt-6 mb-5">
          {t("The patient sees these notes after you save them.")}
        </Text>

        <TextField
          label="Findings"
          placeholder="What you observed and concluded"
          multiline
          value={note}
          onChangeText={setNote}
        />

        <MedicationInput
          medications={diagnosis}
          onMedicationsChange={setDiagnosis}
          onRadioChange={setMedicationRadioValue}
          initialValue="No"
          showTitle
          titleText="Does the patient need medication?"
          subTitle="Add a prescription"
        />

        <TextField
          className="mt-5"
          label="Advice"
          hint="Optional"
          placeholder="Rest, diet, when to book a follow-up"
          multiline
          value={advice}
          onChangeText={setAdvice}
        />
      </ScrollView>

      <View style={{ paddingBottom: insets.bottom + 8 }} className="px-5 pt-3 border-t border-rule bg-background">
        <CustomButton
          title="Save notes"
          disabled={shouldDisableConfirm}
          onPress={() => navigation.navigate("BottomTabs", { role: "doctor" })}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
