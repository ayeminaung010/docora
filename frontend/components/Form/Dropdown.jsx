import DropDownPicker from "react-native-dropdown-picker";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { colors } from "../../constant/theme";

export default function Dropdown({
  data,
  value,
  setValue,
  mode,
  multiple = false,
  disabled = false,
  placeholder,
  zIndex,
  open,
  containerWidth="100%",
  width = "100%",
  setOpen,
  onOpen,
}) {
  const [items, setItems] = useState(data);

  const handleSetOpen = (openState) => {
    if (openState && onOpen) {
      onOpen();
    }
    setOpen(openState);
  };

  return (
    <DropDownPicker
      listMode="SCROLLVIEW"
      open={open}
      value={value}
      items={items}
      setOpen={handleSetOpen}
      setValue={setValue}
      setItems={setItems}
      placeholder={placeholder}
      mode={mode}
      disabled={disabled}
      multiple={multiple}
       containerStyle={{width: containerWidth}}
      style={[styles.dropdown, { width: width}]}
      dropDownContainerStyle={[styles.dropdownContainer, { width:width }]}
      textStyle={styles.dropdownText}
      placeholderStyle={styles.placeholder}
      listItemContainerStyle={styles.listItemContainer}
      listItemLabelStyle={styles.listItemLabel}
      selectedItemContainerStyle={styles.selectedItemContainer}
      selectedItemLabelStyle={styles.selectedItemLabel}
      arrowIconStyle={styles.arrowIcon}
      tickIconStyle={styles.tickIcon}
      zIndex={zIndex}
      disabledStyle={{ opacity: 0.45 }}
      zIndexInverse={3000}
      badgeColors={colors.primaryWash}
      badgeTextStyle={{ color: colors.primary, fontWeight: "600" }}
      badgeDotColors={[colors.primary]}
    />
  );
}

const styles = StyleSheet.create({
  dropdown: {
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 14,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  dropdownContainer: {
    borderColor: colors.rule,
    borderWidth: 1,
    borderRadius: 14,
    backgroundColor: colors.card,
    maxHeight: 300,
    marginTop: 4,
  },
  dropdownText: {
    fontSize: 16,
    color: colors.ink,
  },
  placeholder: {
    fontSize: 16,
    color: colors.faint,
  },
  listItemContainer: {
    paddingHorizontal: 16,
    height: 48,
  },
  listItemLabel: {
    fontSize: 16,
    color: colors.ink,
  },
  selectedItemContainer: {
    backgroundColor: colors.primaryWash,
  },
  selectedItemLabel: {
    color: colors.primary,
    fontWeight: "600",
  },
  arrowIcon: {
    width: 18,
    height: 18,
    tintColor: colors.muted,
  },
  tickIcon: {
    width: 18,
    height: 18,
    tintColor: colors.primary,
  },
});
