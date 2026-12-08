import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useGiveReview } from "../../api/hooks/useConsultations";
import Avatar from "../../components/UI/Avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CustomButton from "../../components/Buttons/CustomButton";
import TextField from "../../components/Form/TextField";
import Chip from "../../components/UI/Chip";
import RatingStar from "../../components/UI/RatingStar";
import { specialtyIconMap } from "../../constant/data/doctorDetails";
import { useI18n } from "../../i18n";

const wentWell = ["Good listener", "Explained clearly", "On time", "Helpful advice"];
const couldImprove = ["Felt rushed", "Unclear instructions", "Started late"];
const ratingWords = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export default function RateDoctor({ navigation, route }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState([]);
  const [publicReview, setPublicReview] = useState("");

  const toggleTag = (tag) =>
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));

  const { consultationId, doctor } = route?.params || {};
  const Icon = specialtyIconMap[doctor?.specialty];
  const { mutate: giveReview, isPending } = useGiveReview();

  const ratingHandler = () =>
    giveReview(
      { consultationId, rating, comment: publicReview.trim(), reviewTags: selectedTags },
      {
        onSuccess: () => {
          Alert.alert(t("Thanks for rating"));
          navigation.goBack();
        },
        onError: (error) => Alert.alert(t("Couldn't send your rating"), error?.response?.data?.message || t("Try again.")),
      }
    );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      className="bg-background"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-3.5">
          <Avatar source={doctor?.profileUrl ? { uri: doctor.profileUrl } : require("../../assets/profile/profile_m.png")} size={56} radius={16} />
          <View>
            <Text className="text-[17px] font-semibold text-ink">{t("Dr. {name}", { name: doctor?.name })}</Text>
            <View className="flex-row items-center gap-1.5 mt-0.5">
              {Icon ? <Icon width={14} height={14} /> : null}
              <Text className="text-sm text-muted">{t(doctor?.specialty)}</Text>
            </View>
          </View>
        </View>

        <Text accessibilityRole="header" className="font-display text-[26px] leading-8 text-ink mt-7">
          {t("How did it go?")}
        </Text>
        <Text className="text-[15px] leading-[22px] text-muted mt-1.5">
          {t("Your rating helps Dr. {name} and helps other patients choose.", { name: doctor?.name })}
        </Text>

        <View className="bg-card rounded-[20px] items-center py-6 mt-5">
          <RatingStar rating={rating} setRating={setRating} size={38} />
          <Text className={`text-[15px] font-semibold mt-3 ${rating ? "text-ink" : "text-faint"}`}>
            {t(rating ? ratingWords[rating] : "Tap a star")}
          </Text>
        </View>

        <Text className="text-sm font-semibold text-ink mt-7 mb-2.5">{t("What went well?")}</Text>
        <View className="flex-row flex-wrap gap-2">
          {wentWell.map((tag) => (
            <Chip key={tag} label={tag} selected={selectedTags.includes(tag)} onPress={() => toggleTag(tag)} />
          ))}
        </View>

        <Text className="text-sm font-semibold text-ink mt-6 mb-2.5">{t("What could be better?")}</Text>
        <View className="flex-row flex-wrap gap-2">
          {couldImprove.map((tag) => (
            <Chip key={tag} label={tag} selected={selectedTags.includes(tag)} onPress={() => toggleTag(tag)} />
          ))}
        </View>

        <TextField
          className="mt-7"
          label="Public review"
          hint="Optional. Shown on the doctor's profile with your first name."
          placeholder="What should other patients know?"
          multiline
          value={publicReview}
          onChangeText={setPublicReview}
        />
      </ScrollView>

      <View style={{ paddingBottom: insets.bottom + 8 }} className="px-5 pt-3 border-t border-rule bg-background">
        <CustomButton title="Submit rating" disabled={!rating || !consultationId || isPending} onPress={ratingHandler} />
      </View>
    </KeyboardAvoidingView>
  );
}
