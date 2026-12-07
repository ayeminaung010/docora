import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import CustomButton from "../Buttons/CustomButton";
import Dropdown from "../Form/Dropdown";
import FormField from "../Form/FormField";
import BaseModal from "./BaseModal";
import { useI18n } from "../../i18n";

const MedicalEditModal = ({
  visible,
  onClose,
  formData,
  onFormChange,
  onSubmit,
  bloodTypeOptions,
  bloodTypeOpen,
  setBloodTypeOpen,
  allergyOptions,
  allergyOpen,
  setAllergyOpen,
  chronicOptions,
  chronicOpen,
  setChronicOpen,
  isLoading,
}) => {
  const { t } = useI18n();
  const [localFormData, setLocalFormData] = useState({
    bloodType: "",
    allergies: [],
    chronic: [],
    medications: "",
  });

  useEffect(() => {
    if (visible) {
      setLocalFormData({
        bloodType: formData.bloodType || "",
        allergies: Array.isArray(formData.allergies) ? formData.allergies : [],
        chronic: Array.isArray(formData.chronic) ? formData.chronic : [],
        medications: formData.medications || "",
      });
    }
  }, [visible, formData]);

  const handleLocalChange = (field, value) => {
    setLocalFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Prepare the data to send
    const dataToSubmit = {
      bloodType: localFormData.bloodType,
      allergies: localFormData.allergies,
      chronic: localFormData.chronic,
      medications: localFormData.medications,
    };

    // Update parent form data
    onFormChange("bloodType", dataToSubmit.bloodType);
    onFormChange("allergies", dataToSubmit.allergies);
    onFormChange("chronic", dataToSubmit.chronic);
    onFormChange("medications", dataToSubmit.medications);
    
    // Call parent submit handler with the data directly
    onSubmit(dataToSubmit);
  };

  const handleClose = () => {
    // Reset to original form data
    setLocalFormData({
      bloodType: formData.bloodType || "",
      allergies: Array.isArray(formData.allergies) ? formData.allergies : [],
      chronic: Array.isArray(formData.chronic) ? formData.chronic : [],
      medications: formData.medications || "",
    });
    
    // Close all dropdowns
    setBloodTypeOpen(false);
    setAllergyOpen(false);
    setChronicOpen(false);
    onClose();
  };

  return (
    <BaseModal
      visible={visible}
      onClose={handleClose}
      title="Edit medical details"
    >
      {/* Blood Type Dropdown (Single Select) */}
      <Text className="w-full text-sm font-semibold text-ink mb-2">{t("Blood type")}</Text>
      <Dropdown
        data={bloodTypeOptions}
        open={bloodTypeOpen}
        setOpen={setBloodTypeOpen}
        value={localFormData.bloodType}
        zIndex={5000}
        placeholder="Select your blood type"
        setValue={(callback) => {
          const newValue =
            typeof callback === "function"
              ? callback(localFormData.bloodType)
              : callback;
          handleLocalChange("bloodType", newValue);
        }}
        onOpen={() => {
          setChronicOpen(false);
          setAllergyOpen(false);
        }}
      />

      {/* Allergies Dropdown (Multi Select) */}
      <Text className="w-full text-sm font-semibold text-ink mb-2 mt-4">{t("Allergies")}</Text>
      <Dropdown
        data={allergyOptions}
        open={allergyOpen}
        setOpen={setAllergyOpen}
        value={localFormData.allergies}
        mode="BADGE"
        multiple={true}
        zIndex={3000}
        placeholder="Select your allergies"
        setValue={(callback) => {
          const newValue =
            typeof callback === "function"
              ? callback(localFormData.allergies)
              : callback;
          handleLocalChange("allergies", newValue);
        }}
        onOpen={() => {
          setChronicOpen(false);
          setBloodTypeOpen(false);
        }}
      />

      {/* Chronic Dropdown (Multi Select) */}
      <Text className="w-full text-sm font-semibold text-ink mb-2 mt-4">{t("Chronic conditions")}</Text>
      <Dropdown
        data={chronicOptions}
        open={chronicOpen}
        setOpen={setChronicOpen}
        value={localFormData.chronic}
        mode="BADGE"
        multiple={true}
        zIndex={2000}
        placeholder="Select chronic conditions"
        setValue={(callback) => {
          const newValue =
            typeof callback === "function"
              ? callback(localFormData.chronic)
              : callback;
          handleLocalChange("chronic", newValue);
        }}
        onOpen={() => {
          setAllergyOpen(false);
          setBloodTypeOpen(false);
        }}
      />

      <View className="h-4" />
      <FormField
        label="Current medications"
        value={localFormData.medications}
        onChangeText={(text) => handleLocalChange("medications", text)}
        placeholder="Separate with commas"
        multiline={true}
        numberOfLines={3}
      />

      <CustomButton
        title="Save changes"
        onPress={handleSubmit}
        disabled={isLoading}
      />
    </BaseModal>
  );
};

export default MedicalEditModal;