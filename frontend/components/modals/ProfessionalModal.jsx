import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import CustomButton from "../Buttons/CustomButton";
import Dropdown from "../Form/Dropdown";
import FormField from "../Form/FormField";
import BaseModal from "./BaseModal";
import { useI18n } from "../../i18n";

const ProfessionalModal = ({
  visible,
  onClose,
  formData,
  onFormChange,
  onSubmit,
  experienceOptions,
  experienceOpen,
  setExperienceOpen,
  specialtyOptions,
  specialtyOpen,
  setSpecialtyOpen,
}) => {
  const { t } = useI18n();
  const [localFormData, setLocalFormData] = useState({
    experience: "",
    specialty: "",
    workPlace: "",
    graduated: "",
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (visible && !isInitialized) {
      setLocalFormData({
        experience: formData.experience || "",
        specialty: formData.specialty || "",
        workPlace: formData.workPlace || "",
        graduated: formData.graduated || "",
      });
      setIsInitialized(true);
    } else if (!visible) {
      setIsInitialized(false);
    }
  }, [
    visible,
    formData.experience,
    formData.specialty,
    formData.workPlace,
    formData.graduated,
    isInitialized,
  ]);

  const handleLocalChange = (field, value) => {
    setLocalFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Update parent component's form data
    onFormChange("experience", localFormData.experience);
    onFormChange("specialty", localFormData.specialty);
    onFormChange("workPlace", localFormData.workPlace);
    onFormChange("graduated", localFormData.graduated);
    
    // Call parent's submit handler with the modal data
    onSubmit(localFormData);
  };

  const handleClose = () => {
    // Reset local form data to match parent's form data
    setLocalFormData({
      experience: formData.experience || "",
      specialty: formData.specialty || "",
      workPlace: formData.workPlace || "",
      graduated: formData.graduated || "",
    });
    setExperienceOpen(false);
    setSpecialtyOpen(false);
    onClose();
  };

  return (
    <BaseModal
      visible={visible}
      onClose={handleClose}
      title="Edit professional details"
    >
      {/* Experience Dropdown (Single Select) */}
      <Text className="w-full text-sm font-semibold text-ink mb-2">{t("Years of experience")}</Text>
      <Dropdown
        data={experienceOptions}
        open={experienceOpen}
        setOpen={setExperienceOpen}
        value={localFormData.experience}
        zIndex={5000}
        placeholder="Select a range"
        setValue={(callback) => {
          const newValue =
            typeof callback === "function"
              ? callback(localFormData.experience)
              : callback;
          handleLocalChange("experience", newValue);
        }}
        onOpen={() => {
          setSpecialtyOpen(false);
        }}
      />

      {/* Specialty Dropdown (Single Select) */}
      <Text className="w-full text-sm font-semibold text-ink mb-2 mt-4">{t("Specialty")}</Text>
      <Dropdown
        data={specialtyOptions}
        open={specialtyOpen}
        setOpen={setSpecialtyOpen}
        value={localFormData.specialty}
        zIndex={3000}
        placeholder="Select a specialty"
        setValue={(callback) => {
          const newValue =
            typeof callback === "function"
              ? callback(localFormData.specialty)
              : callback;
          handleLocalChange("specialty", newValue);
        }}
        onOpen={() => {
          setExperienceOpen(false);
        }}
      />
      <View className="h-4" />
      <FormField
        label="Current workplace"
        value={localFormData.workPlace}
        onChangeText={(text) => handleLocalChange("workPlace", text)}
        placeholder="Hospital or clinic"
      />
      <FormField
        label="Medical school"
        value={localFormData.graduated}
        onChangeText={(text) => handleLocalChange("graduated", text)}
        placeholder="University name"
      />

      <CustomButton
        title="Save changes"
        onPress={handleSubmit}
      />
    </BaseModal>
  );
};

export default ProfessionalModal;