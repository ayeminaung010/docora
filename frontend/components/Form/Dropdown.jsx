import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";
import CustomButton from "../Buttons/CustomButton";
import BaseModal from "../modals/BaseModal";

// Select field that lists its options in a bottom sheet, so the list can never slide under other content.
// `open` / `setOpen` stay with the caller as before; with `multiple` the sheet stays open until Done.
export default function Dropdown({
  data,
  value,
  setValue,
  multiple = false,
  disabled = false,
  placeholder,
  open,
  setOpen,
  onOpen,
  containerWidth = "100%",
}) {
  const { t } = useI18n();
  const selected = multiple ? value || [] : value;
  const labelOf = (v) => t(data.find((item) => item.value === v)?.label ?? v);
  const shown = multiple ? selected.map(labelOf).join(", ") : selected ? labelOf(selected) : "";

  const choose = (v) => {
    if (!multiple) {
      setValue(v);
      setOpen(false);
    } else {
      setValue(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
    }
  };

  return (
    <View style={{ width: containerWidth }}>
      <Pressable
        disabled={disabled}
        onPress={() => {
          onOpen?.();
          setOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel={shown ? `${t(placeholder)}: ${shown}` : t(placeholder)}
        className={`h-[52px] px-4 flex-row items-center gap-2 bg-card border rounded-[14px] ${
          open ? "border-primary" : "border-rule"
        } ${disabled ? "opacity-45" : ""}`}
      >
        <Text numberOfLines={1} className={`flex-1 text-base ${shown ? "text-ink" : "text-faint"}`}>
          {shown || t(placeholder)}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </Pressable>

      <BaseModal visible={!!open} onClose={() => setOpen(false)} title={placeholder}>
        <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false} className="bg-card rounded-[16px]">
          {data.map((item, i) => {
            const active = multiple ? selected.includes(item.value) : selected === item.value;
            return (
              <Pressable
                key={item.value}
                onPress={() => choose(item.value)}
                accessibilityRole={multiple ? "checkbox" : "radio"}
                accessibilityState={{ checked: active }}
                className={`flex-row items-center gap-3 px-4 h-12 active:bg-primary-wash ${i ? "border-t border-rule" : ""}`}
              >
                <Text className={`flex-1 text-base ${active ? "font-semibold text-primary" : "text-ink"}`}>{t(item.label)}</Text>
                {active && <Ionicons name="checkmark" size={20} color={colors.primary} />}
              </Pressable>
            );
          })}
        </ScrollView>
        {multiple && <CustomButton title="Done" onPress={() => setOpen(false)} className="mt-4" />}
      </BaseModal>
    </View>
  );
}
