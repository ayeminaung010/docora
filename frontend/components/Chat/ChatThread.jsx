import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import { Alert, FlatList, Keyboard, Platform, Pressable, Text, TextInput, View } from "react-native";
import Avatar from "../UI/Avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../constant/theme";
import { BackButton } from "../UI/Header";
import { useI18n } from "../../i18n";

const COMPOSER_HEIGHT = 72;
const formatTime = (date) => date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

const Bubble = ({ item }) => {
  const isMe = item.sender === "me";
  return (
    <View className={`mb-3 max-w-[78%] ${isMe ? "self-end items-end" : "self-start items-start"}`}>
      <View className={`px-4 py-2.5 rounded-[18px] ${isMe ? "bg-primary rounded-br-[6px]" : "bg-card rounded-bl-[6px]"}`}>
        <Text className={`text-base leading-[22px] ${isMe ? "text-white" : "text-ink"}`}>{item.text}</Text>
      </View>
      <Text className="text-xs text-faint tabular-nums mt-1 px-1">{formatTime(item.timestamp)}</Text>
    </View>
  );
};

const IconButton = ({ name, label, onPress }) => {
  const { t } = useI18n();
  return (
  <Pressable
    onPress={onPress}
    hitSlop={6}
    accessibilityRole="button"
    accessibilityLabel={t(label)}
    className="w-11 h-11 rounded-full items-center justify-center active:bg-primary-wash"
  >
    <Ionicons name={name} size={22} color={colors.primary} />
  </Pressable>
  );
};

// One-to-one conversation shared by PatientMessenger and DoctorMessenger.
export default function ChatThread({ name, image, initialMessages, onBack, onOpenProfile }) {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [messages, setMessages] = useState(initialMessages);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const listRef = useRef(null);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    });
    const hide = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () =>
      setKeyboardHeight(0)
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const sendMessage = () => {
    const text = inputText.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { id: Date.now().toString(), text, sender: "me", timestamp: new Date() }]);
    setInputText("");

    // shortcut: simulated reply until chat is wired to a real backend.
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), text: "Thanks, I've read this. I'll reply properly shortly.", sender: "other", timestamp: new Date() },
      ]);
    }, 2000);
  };

  const canSend = inputText.trim().length > 0;
  const bottomInset = keyboardHeight > 0 ? 8 : Math.max(insets.bottom, 12);

  return (
    <View className="flex-1 bg-background">
      <View style={{ paddingTop: insets.top + 8 }} className="flex-row items-center gap-3 px-5 pb-3 border-b border-rule bg-background">
        <BackButton onPress={onBack} />
        <Pressable
          onPress={onOpenProfile}
          disabled={!onOpenProfile}
          accessibilityRole={onOpenProfile ? "button" : undefined}
          className="flex-1 flex-row items-center gap-3"
        >
          <Avatar source={image} size={40} radius={12} />
          <View className="flex-1">
            <Text numberOfLines={1} className="text-[17px] font-semibold text-ink">
              {name}
            </Text>
            <Text className={`text-sm ${isTyping ? "text-primary" : "text-muted"}`}>{t(isTyping ? "Typing…" : "Online")}</Text>
          </View>
        </Pressable>
        <IconButton name="videocam-outline" label="Start video call" />
        <IconButton name="call-outline" label="Start voice call" />
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Bubble item={item} />}
        className="flex-1"
        style={{ marginBottom: COMPOSER_HEIGHT + bottomInset + keyboardHeight }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />

      <View
        style={{ position: "absolute", left: 0, right: 0, bottom: keyboardHeight, paddingBottom: bottomInset }}
        className="flex-row items-end gap-2 px-4 pt-3 bg-background border-t border-rule"
      >
        <IconButton
          name="add"
          label="Attach a file"
          onPress={() => Alert.alert(t("Attachments aren't available yet"), t("You can describe the file in a message for now."))}
        />
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder={t("Message")}
          placeholderTextColor={colors.faint}
          multiline
          // web renders a 2-row textarea by default; native grows on its own.
          {...(Platform.OS === "web" ? { numberOfLines: 1 } : null)}
          maxLength={1000}
          onSubmitEditing={Platform.OS === "ios" ? sendMessage : undefined}
          returnKeyType={Platform.OS === "ios" ? "send" : "default"}
          blurOnSubmit={false}
          className="flex-1 bg-card border border-rule rounded-[22px] px-4 text-base text-ink"
          style={{ minHeight: 44, maxHeight: 110, paddingTop: 11, paddingBottom: 11 }}
        />
        <Pressable
          onPress={sendMessage}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel={t("Send")}
          accessibilityState={{ disabled: !canSend }}
          className={`w-11 h-11 rounded-full items-center justify-center ${canSend ? "bg-primary" : "bg-rule"}`}
        >
          <Ionicons name="arrow-up" size={22} color={canSend ? "#fff" : colors.faint} />
        </Pressable>
      </View>
    </View>
  );
}
