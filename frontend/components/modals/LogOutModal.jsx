import { Text, View } from "react-native";
import CustomButton from "../Buttons/CustomButton";
import BaseModal from "./BaseModal";

const LogoutModal = ({ visible, onClose, onConfirmLogout }) => {
  const handleLogout = () => {
    onClose();
    onConfirmLogout?.();
  };

  return (
    <BaseModal visible={visible} onClose={onClose} title="Log out of Docora?">
      <Text className="text-base leading-6 text-muted -mt-2 mb-4">
        You'll need your email and password to sign back in.
      </Text>
      <View className="flex-row gap-3">
        <CustomButton title="Cancel" variant="secondary" width="flex-1" onPress={onClose} />
        <CustomButton title="Log out" variant="danger" width="flex-1" onPress={handleLogout} />
      </View>
    </BaseModal>
  );
};

export default LogoutModal;
