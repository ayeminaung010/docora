import { useState } from "react";
import { Text, View } from "react-native";
import CustomButton from "../Buttons/CustomButton";
import Chip from "../UI/Chip";
import BaseModal from "./BaseModal";
import { useI18n } from "../../i18n";

const filterData = {
  date: ["Today", "Tomorrow", "This week", "This morning", "This afternoon", "This evening"],
  channelType: ["All", "Chat", "Video call", "Audio call"],
};

const groups = [
  { key: "date", title: "When" },
  { key: "channelType", title: "Consultation type" },
];

export default function FilterModal({ visible, onClose, onSubmit }) {
  const { t } = useI18n();
  const [filterState, setfilterState] = useState({ date: [], channelType: [] });

  const handleFilter = (value, type) => {
    setfilterState((prev) => ({
      ...prev,
      [type]: prev[type].includes(value) ? prev[type].filter((item) => item !== value) : [...prev[type], value],
    }));
  };

  const handleClear = () => setfilterState({ date: [], channelType: [] });

  const handleClose = () => {
    handleClear();
    onClose();
  };

  const handleFilterSubmit = () => {
    onSubmit(filterState);
    handleClose();
  };

  return (
    <BaseModal visible={visible} onClose={handleClose} title="Filter appointments">
      {groups.map(({ key, title }) => (
        <View key={key} className="mb-5">
          <Text className="text-sm font-semibold text-ink mb-2.5">{t(title)}</Text>
          <View className="flex-row flex-wrap gap-2">
            {filterData[key].map((item) => (
              <Chip
                key={item}
                label={item}
                selected={filterState[key].includes(item)}
                onPress={() => handleFilter(item, key)}
              />
            ))}
          </View>
        </View>
      ))}
      <View className="flex-row gap-3">
        <CustomButton title="Clear" variant="secondary" width="flex-1" onPress={handleClear} />
        <CustomButton title="Show results" width="flex-1" onPress={handleFilterSubmit} />
      </View>
    </BaseModal>
  );
}
