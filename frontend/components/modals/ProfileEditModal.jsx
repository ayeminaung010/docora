import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useState } from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";
import CustomButton from "../Buttons/CustomButton";
import Dropdown from "../Form/Dropdown";
import FormField from "../Form/FormField";
import BaseModal from "./BaseModal";
import Ionicons from "@expo/vector-icons/Ionicons";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

const ProfileEditModal = ({
  visible,
  onClose,
  formData,
  onFormChange,
  onSubmit,
  genderOptions,
  genderOpen,
  setGenderOpen,
  birthOpen,
  setBirthOpen,
  userType
}) => {
  const { t, formatDate } = useI18n();

  const [localFormData, setLocalFormData] = useState({
    name: "",
    gender: "",
  });

  const [bd, setBd] = React.useState(new Date());
  const [birthDateSelected, setBirthDateSelected] = React.useState(false);

  useEffect(() => {
    if (visible) {
      setLocalFormData({
        name: formData.name || "",
        gender: formData.gender || "",
      });

      if (formData.birthday) {
        const initialDate = new Date(formData.birthday);
        if (!isNaN(initialDate.getTime())) {
          // Check if it's a valid date
          setBd(initialDate);
          setBirthDateSelected(true);
        }
      } else {
        setBd(new Date()); // Reset to current date if no birthday provided
        setBirthDateSelected(false);
      }
    }
  }, [visible, formData]);

  const calculateAge = (birthday) => {
    if (!birthday) return "";
    const today = new Date();
    const birthDate = new Date(birthday);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  };

  const handleLocalChange = (field, value) => {
    setLocalFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBirthdayChange = (event, selectedDate) => {
    setBirthOpen(Platform.OS === "ios");
    if (selectedDate) {
      setBd(selectedDate);
      setBirthDateSelected(true);
    }
  };

 const handleSubmit = () => {
  // Prepare the data to send
  const dataToSubmit = {
    name: localFormData.name,
    gender: localFormData.gender,
    birthday: null, // default
  };

  // Only include birthday data if a valid date was actually selected
  if (birthDateSelected && bd && !isNaN(bd.getTime())) {
    dataToSubmit.birthday = bd.toISOString();
  }

  // Update parent form data
  onFormChange("name", dataToSubmit.name);
  onFormChange("gender", dataToSubmit.gender);
  onFormChange("birthday", dataToSubmit.birthday);
  
  // Call parent submit handler with the data directly
  onSubmit(dataToSubmit);
};
  const handleClose = () => {
    setLocalFormData({
      name: formData.name || "",
      gender: formData.gender || "",
    });

    if (formData.birthday) {
      const initialDate = new Date(formData.birthday);
      if (!isNaN(initialDate.getTime())) {
        setBd(initialDate);
        setBirthDateSelected(true);
      }
    } else {
      setBd(new Date());
      setBirthDateSelected(false);
    }

    // Close any open dropdowns
    setGenderOpen(false);
    setBirthOpen(false);
    onClose();
  };

  const isValidAge = calculateAge(bd) >= 15;

  return (
    <View>
      {userType === "patient" ? (
        <BaseModal visible={visible} onClose={handleClose} title="Edit profile">
          <FormField
            label="Name"
            value={localFormData.name}
            onChangeText={(text) => handleLocalChange("name", text)}
            placeholder="Enter your name"
          />

          <View className="mb-4 w-full">
            <Text className="text-sm font-semibold text-ink mb-2">{t("Date of birth")}</Text>
            <TouchableOpacity
              onPress={() => {
                setGenderOpen(false);
                setBirthOpen(true);
              }}
            >
              <View className="h-[52px] px-4 flex-row items-center justify-between bg-card border border-rule rounded-[14px]">
                <Text className={`text-base ${birthDateSelected ? "text-ink" : "text-faint"}`}>
                  {birthDateSelected ? formatDate(bd, "full") : t("Pick a date")}
                </Text>
                <Ionicons name="calendar-outline" size={18} color={colors.muted} />
              </View>
            </TouchableOpacity>
            {birthOpen && (
              <DateTimePicker
                value={bd}
                mode="date"
                onChange={handleBirthdayChange}
                maximumDate={new Date()}
              />
            )}
            {!isValidAge && birthDateSelected && (
              <Text className="text-sm text-danger mt-1.5">
                {t("You need to be at least 15 to use Docora.")}
              </Text>
            )}
          </View>

          <View className="w-full mb-2">
            <Text className="text-sm font-semibold text-ink mb-2">{t("Gender")}</Text>
            <Dropdown
              data={genderOptions}
              open={genderOpen}
              setOpen={setGenderOpen}
              value={localFormData.gender}
              setValue={(callback) => {
                const newValue =
                  typeof callback === "function"
                    ? callback(localFormData.gender)
                    : callback;
                handleLocalChange("gender", newValue);
              }}
              placeholder="Select your gender"
              onOpen={() => setBirthOpen(false)}
            />
          </View>

          <CustomButton
            title="Save changes"
            onPress={handleSubmit}
            disabled={birthDateSelected && !isValidAge}
          />
        </BaseModal>
      ) : (
        <BaseModal visible={visible} onClose={handleClose} title="Edit name">
          <FormField
            label="Name"
            value={localFormData.name}
            onChangeText={(text) => handleLocalChange("name", text)}
            placeholder="Enter your name"
          />
          <CustomButton
            title="Save changes"
            onPress={handleSubmit}
            disabled={localFormData.name === ""}
          />
        </BaseModal>
      )}
    </View>
  );
};

export default ProfileEditModal;