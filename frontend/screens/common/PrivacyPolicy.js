import { ScrollView, Text, View } from "react-native";
import { useI18n } from "../../i18n";

const sections = [
  {
    title: "What we collect",
    content:
      "The details you give us when you create an account, fill in your profile or book a visit: your name, email, phone number and the health information you choose to share. We also keep basic logs of how the app is used and which device it runs on.",
  },
  {
    title: "How we use it",
    content:
      "To run your account, match you with doctors, hold consultations and keep your records in one place. Your doctor sees the health details attached to a booking so they can prepare.",
  },
  {
    title: "Who we share it with",
    content:
      "Only the doctors you book with, and the services we need to run the app. We share data beyond that only when the law requires it or to protect someone's safety.",
  },
  {
    title: "How we protect it",
    content: "We use reasonable technical and organisational measures to stop unauthorised access, use or disclosure.",
  },
  {
    title: "Changes to this policy",
    content: "When we change this policy we'll post the new version here and tell you in the app.",
  },
  {
    title: "Contact",
    content: "Questions about your data? Email docora@gmail.com.",
  },
];

export default function PrivacyPolicy() {
  const { t } = useI18n();
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 }}>
      <Text className="text-[17px] leading-[26px] text-ink">
        {t("Your health information is personal. This page explains what Docora collects, why, and who can see it.")}
      </Text>
      {sections.map((section) => (
        <View key={section.title} className="mt-7">
          <Text accessibilityRole="header" className="text-[17px] font-semibold text-ink mb-1.5">
            {t(section.title)}
          </Text>
          <Text className="text-base leading-[25px] text-muted">{t(section.content)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
