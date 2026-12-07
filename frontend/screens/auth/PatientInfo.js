import DateTimePicker from "@react-native-community/datetimepicker";
import React from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import CustomButton from "../../components/Buttons/CustomButton";
import DateField from "../../components/Form/DateField";
import Dropdown from "../../components/Form/Dropdown";
import SegmentedControl, { yesNo } from "../../components/UI/SegmentedControl";
import {
  gender,
  bloodType,
  allergy,
  chronical,
} from "./../../constant/data/patientDetails";
import { useAuth } from "../../components/Providers/AuthProvider";
import { usePatientDetailForm } from "./../../api/hooks/usePatientData";
import { useI18n } from "../../i18n";

export default function PatientInfo({ navigation }) {
  const { t } = useI18n();
  const [genderValue, setGenderValue] = React.useState("");
  const [genderOpen, setGenderOpen] = React.useState(false);
  const [bloodTypeValue, setBloodTypeValue] = React.useState("");
  const [bloodTypeOpen, setBloodTypeOpen] = React.useState(false);
  const [bd, setBd] = React.useState(new Date());
  const [birthOpen, setBirthOpen] = React.useState(false);
  const [birthDateSelected, setBirthDateSelected] = React.useState(false); // Track if user selected a date

  const [allergies, setAllergies] = React.useState([]);
  const [allergyOpen, setAllergyOpen] = React.useState(false);
  const [chronic, setChronic] = React.useState([]);
  const [chronicOpen, setChronicOpen] = React.useState(false);
  const [allergyValue, setAllergyValue] = React.useState("No");
  const [chronicValue, setChronicValue] = React.useState("No");

  const haveAllergy = allergyValue === "Yes";
  const haveChronic = chronicValue === "Yes";
  const isVaildAge = new Date().getFullYear() - bd.getFullYear() >= 15;
  const isDetailCompleted =
    genderValue !== "" && bloodTypeValue !== "" && isVaildAge;

  const { mutate, isLoading } = usePatientDetailForm();
  const { session, setSession } = useAuth();

  const handleDropdownOpen = (dropdownName) => {
    switch (dropdownName) {
      case "gender":
        setGenderOpen(true);
        setBloodTypeOpen(false);
        setAllergyOpen(false);
        setChronicOpen(false);
        break;
      case "blood":
        setBloodTypeOpen(true);
        setGenderOpen(false);
        setAllergyOpen(false);
        setChronicOpen(false);
        break;
      case "allergy":
        setAllergyOpen(true);
        setBloodTypeOpen(false);
        setGenderOpen(false);
        setChronicOpen(false);
        break;
      case "chronic":
        setAllergyOpen(false);
        setBloodTypeOpen(false);
        setGenderOpen(false);
        setChronicOpen(true);
        break;
      default:
        setGenderOpen(false);
        setAllergyOpen(false);
        setBloodTypeOpen(false);
        setChronicOpen(false);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString();
  };

  const confirmHandler = () => {
    const formData = {
      gender: genderValue,
      bloodType: bloodTypeValue,
      allergies: allergies,
      chronicConditions: chronic,
      dateOfBirth: bd,
    };
    mutate(formData, {
      onSuccess: ({ data }) => {
        const user = data?.user;  
        console.log("Update successful!", user);
        setSession({ ...session, user: user });
        // navigation.replace("BottomTabs", { role: "PATIENT" });
      },
      onError: (error) => {
        console.error("Update failed:", error);
      },
    });
  };

  const closeDropdowns = () => handleDropdownOpen(null);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      onScrollBeginDrag={closeDropdowns}
    >
      <Text className="text-base leading-6 text-muted mb-6">
        {t("Doctors read this before your visit. You can change it later in your profile.")}
      </Text>

      <View className="mb-5" style={{ zIndex: 4000 }}>
        <Text className="text-sm font-semibold text-ink mb-2">{t("Gender")}</Text>
        <Dropdown
          data={gender}
          open={genderOpen}
          setOpen={setGenderOpen}
          value={genderValue}
          zIndex={3000}
          setValue={setGenderValue}
          placeholder="Select your gender"
          onOpen={() => handleDropdownOpen("gender")}
        />
      </View>

      <View className="mb-5">
        <DateField
          label="Date of birth"
          value={birthDateSelected ? formatDate(bd) : ""}
          onPress={() => {
            closeDropdowns();
            setBirthOpen(true);
          }}
          error={!isVaildAge && birthDateSelected ? "You need to be at least 15 to use Docora." : undefined}
        />
        {birthOpen && (
          <DateTimePicker
            value={bd}
            mode="date"
            onChange={(event, selectedDate) => {
              setBirthOpen(Platform.OS === "ios");
              if (selectedDate) {
                setBd(selectedDate);
                setBirthDateSelected(true);
              }
            }}
            maximumDate={new Date()}
          />
        )}
      </View>

      <View className="mb-5" style={{ zIndex: 3000 }}>
        <Text className="text-sm font-semibold text-ink mb-2">{t("Blood type")}</Text>
        <Dropdown
          data={bloodType}
          open={bloodTypeOpen}
          setOpen={setBloodTypeOpen}
          value={bloodTypeValue}
          zIndex={2000}
          setValue={setBloodTypeValue}
          placeholder="Select your blood type"
          onOpen={() => handleDropdownOpen("blood")}
        />
      </View>

      <View className="mb-5" style={{ zIndex: 2000 }}>
        <Text className="text-sm font-semibold text-ink mb-2">{t("Do you have any allergies?")}</Text>
        <SegmentedControl options={yesNo} value={allergyValue} onChange={setAllergyValue} className="w-44" />
        {haveAllergy && (
          <View className="mt-3">
            <Dropdown
              data={allergy}
              open={allergyOpen}
              setOpen={setAllergyOpen}
              value={allergies}
              mode="BADGE"
              multiple={true}
              zIndex={1000}
              setValue={setAllergies}
              placeholder="Select allergies"
              onOpen={() => handleDropdownOpen("allergy")}
            />
          </View>
        )}
      </View>

      <View className="mb-6" style={{ zIndex: 1000 }}>
        <Text className="text-sm font-semibold text-ink mb-2">{t("Any long-term conditions?")}</Text>
        <SegmentedControl options={yesNo} value={chronicValue} onChange={setChronicValue} className="w-44" />
        {haveChronic && (
          <View className="mt-3">
            <Dropdown
              data={chronical}
              open={chronicOpen}
              setOpen={setChronicOpen}
              value={chronic}
              mode="BADGE"
              multiple={true}
              zIndex={100}
              setValue={setChronic}
              placeholder="Select conditions"
              onOpen={() => handleDropdownOpen("chronic")}
            />
          </View>
        )}
      </View>

      <CustomButton title="Save and continue" disabled={!isDetailCompleted} onPress={confirmHandler} />
    </ScrollView>
  );
}
