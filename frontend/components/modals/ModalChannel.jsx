import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import { Pressable, Text, View } from "react-native";
import { consultationChannels } from "../../constant/data/timeSlot";
import { colors } from "../../constant/theme";
import CustomButton from "../Buttons/CustomButton";
import BaseModal from "./BaseModal";
import { useI18n } from "../../i18n";

export const renderChannelIcon = (iconName, iconLibrary, iconColor, size = 22) => {
  switch (iconLibrary) {
    case "MaterialIcons":
      return <MaterialIcons name={iconName} size={size} color={iconColor} />;
    case "MaterialCommunityIcons":
      return <MaterialCommunityIcons name={iconName} size={size} color={iconColor} />;
    default:
      return <Ionicons name={iconName} size={size} color={iconColor} />;
  }
};

export default function ModalChannel({
  modalVisible,
  setModalVisible,
  selectedDate,
  selectedTime,
  selectedChannel,
  setSelectedChannel,
  doctorProfile,
}) {
  const navigation = useNavigation();
  const { t } = useI18n();

  const handleConfirmConsultation = () => {
    if (!selectedChannel) return;
    const bookingDetails = {
      date: selectedDate,
      time: selectedTime,
      channel: selectedChannel,
      doctor: doctorProfile,
    };
    setModalVisible(false);
    setSelectedChannel(null);
    navigation.navigate("HealthConcern", bookingDetails);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedChannel(null);
  };

  return (
    <BaseModal
      visible={modalVisible}
      onClose={closeModal}
      title="How do you want to meet?"
      subtitle="Each consultation is 15 minutes."
    >
      <View className="gap-2.5">
        {consultationChannels.map((channel) => {
          const selected = selectedChannel?.id === channel.id;
          return (
            <Pressable
              key={channel.id}
              onPress={() => setSelectedChannel(channel)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              className={`flex-row items-center gap-3.5 p-3.5 rounded-[16px] border ${
                selected ? "bg-primary-wash border-primary" : "bg-card border-rule"
              }`}
            >
              <View className={`w-10 h-10 rounded-xl items-center justify-center ${selected ? "bg-card" : "bg-background"}`}>
                {renderChannelIcon(channel.iconName, channel.iconLibrary, colors.primary)}
              </View>
              <Text className="flex-1 text-base font-semibold text-ink">{t(channel.title.trim())}</Text>
              <Text className="text-sm text-muted">{t(channel.cost)}</Text>
              <View
                className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                  selected ? "border-primary" : "border-rule"
                }`}
              >
                {selected && <View className="w-2.5 h-2.5 rounded-full bg-primary" />}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View className="flex-row gap-3 mt-5">
        <CustomButton title="Cancel" variant="secondary" width="flex-1" onPress={closeModal} />
        <CustomButton
          title="Continue"
          width="flex-1"
          onPress={handleConfirmConsultation}
          disabled={!selectedChannel}
        />
      </View>
    </BaseModal>
  );
}
