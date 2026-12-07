import React from "react";
import BaseModal from "./BaseModal";
import FormField from "../Form/FormField";
import CustomButton from "../Buttons/CustomButton";

const EmergencyContactModal = ({ 
  visible, 
  onClose, 
  formData, 
  onFormChange, 
  onSubmit 
}) => {
  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title="Edit emergency contact"
    >
      <FormField
        label="Name"
        value={formData.name}
        onChangeText={(text) => onFormChange('name', text)}
        placeholder="Enter emergency contact name"
      />

      <FormField
        label="Phone"
        value={formData.phone}
        onChangeText={(text) => onFormChange('phone', text)}
        placeholder="Enter emergency contact phone"
        keyboardType="phone-pad"
      />

      <CustomButton
        title="Save changes"
        onPress={onSubmit}
      />
    </BaseModal>
  );
};

export default EmergencyContactModal;