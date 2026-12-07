import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../constant/theme";
import CustomButton from "../Buttons/CustomButton";
import SegmentedControl, { yesNo } from "../UI/SegmentedControl";
import Dropdown from "./Dropdown";
import TextField from "./TextField";
import { useI18n } from "../../i18n";

const amount = [
  { label: "50mg", value: "50mg" },
  { label: "100mg", value: "100mg" },
  { label: "150mg", value: "150mg" },
  { label: "200mg", value: "200mg" },
  { label: "250mg", value: "250mg" },
  { label: "300mg", value: "300mg" },
  { label: "350mg", value: "350mg" },
  { label: "400mg", value: "400mg" },
  { label: "450mg", value: "450mg" },
  { label: "500mg", value: "500mg" },
];

const timesOptions = [
  { label: "1 time a day", value: "1 time a day" },
  { label: "2 time a day", value: "2 time a day" },
  { label: "3 time a day", value: "3 time a day" },
  { label: "4 time a day", value: "4 time a day" },
  { label: "Once a week", value: "Once a week" },
  { label: "Twice a week", value: "Twice a week" },
  { label: "As needed", value: "As needed" },
];

const MedicationInput = ({
  medications,
  onMedicationsChange,
  initialValue = "No",
  showTitle = true,
  titleText = "",
  subTitle = "Add your medication",
  onRadioChange,
  containerStyle = {},
}) => {
  const { t } = useI18n();
  const [medicationValue, setMedicationValue] = React.useState(initialValue);
  const [medicationName, setMedicationName] = React.useState("");
  const [selectedAmount, setSelectedAmount] = React.useState("");
  const [selectedTimes, setSelectedTimes] = React.useState("");
  const [showAmountPicker, setShowAmountPicker] = React.useState(false);
  const [showTimesPicker, setShowTimesPicker] = React.useState(false);

  const haveMedication = medicationValue === "Yes";
  const medicationFormValid = medicationName !== "" && selectedAmount !== "" && selectedTimes !== "";

  const addMedication = () => {
    if (medicationName.trim() && selectedAmount && selectedTimes) {
      onMedicationsChange([
        ...medications,
        { name: medicationName, amount: selectedAmount, times: selectedTimes },
      ]);
      setMedicationName("");
      setSelectedAmount("");
      setSelectedTimes("");
    }
  };

  const removeMedication = (index) => {
    onMedicationsChange(medications.filter((_, i) => i !== index));
  };

  const handleRadioChange = (newValue) => {
    setMedicationValue(newValue);
    onRadioChange && onRadioChange(newValue);
    if (newValue === "No" && medications.length > 0) {
      onMedicationsChange([]);
    }
  };

  return (
    <View style={containerStyle} className="mb-5">
      {showTitle && <Text className="text-sm font-semibold text-ink mb-2">{t(titleText)}</Text>}
      <SegmentedControl options={yesNo} value={medicationValue} onChange={handleRadioChange} className="w-44" />

      {haveMedication && (
        <View className="mt-3 p-4 bg-card rounded-[20px] border border-rule">
          <Text className="text-[15px] font-semibold text-ink mb-3">{t(subTitle)}</Text>

          {medications.map((medication, index) => (
            <View
              key={index}
              className="flex-row items-center gap-3 py-2.5 mb-2 border-b border-rule"
            >
              <View className="w-9 h-9 rounded-xl bg-primary-wash items-center justify-center">
                <MaterialCommunityIcons name="pill" size={18} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-[15px] font-semibold text-ink">{medication.name}</Text>
                <Text className="text-sm text-muted">
                  {medication.amount}, {t(medication.times)}
                </Text>
              </View>
              <Pressable
                onPress={() => removeMedication(index)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t("Remove {name}", { name: medication.name })}
              >
                <Ionicons name="close-circle" size={22} color={colors.faint} />
              </Pressable>
            </View>
          ))}

          <TextField
            placeholder="Medication name"
            value={medicationName}
            onChangeText={setMedicationName}
            className="mb-3"
          />

          <View className="mb-1 flex-row items-center justify-between">
            <Dropdown
              containerWidth="49%"
              data={amount}
              open={showAmountPicker}
              setOpen={setShowAmountPicker}
              value={selectedAmount}
              zIndex={1000}
              setValue={setSelectedAmount}
              placeholder="Dose"
            />
            <Dropdown
              containerWidth="49%"
              data={timesOptions}
              open={showTimesPicker}
              setOpen={setShowTimesPicker}
              value={selectedTimes}
              zIndex={1000}
              setValue={setSelectedTimes}
              placeholder="How often"
            />
          </View>

          <CustomButton
            title="Add medication"
            variant="secondary"
            disabled={!medicationFormValid}
            icon={<Ionicons name="add" size={20} color={colors.ink} />}
            onPress={addMedication}
          />
        </View>
      )}
    </View>
  );
};

export default MedicationInput;
