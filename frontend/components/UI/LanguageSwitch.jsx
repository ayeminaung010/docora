import { Pressable, Text, View } from "react-native";
import { languages, useI18n } from "../../i18n";

// Flag toggle for the app language; each flag still carries the language's own name for screen readers.
export default function LanguageSwitch({ className = "" }) {
  const { lang, setLang } = useI18n();
  return (
    <View accessibilityRole="radiogroup" className={`flex-row p-1 rounded-full bg-rule/60 ${className}`}>
      {languages.map((l) => {
        const active = l.code === lang;
        return (
          <Pressable
            key={l.code}
            onPress={() => setLang(l.code)}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityLabel={l.name}
            accessibilityState={{ checked: active }}
            className={`w-11 h-9 rounded-full items-center justify-center ${active ? "bg-card" : "opacity-45"}`}
          >
            <Text className="text-[20px]">{l.flag}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
