import Ionicons from "@expo/vector-icons/Ionicons";
import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";
import { useCreateConsultation } from "../../api/hooks/useConsultations";
import { useAuth } from "../../components/Providers/AuthProvider";
import { getFileURL, uploadFile } from "../../utils/fileUpload";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import Avatar from "../../components/UI/Avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CustomButton from "../../components/Buttons/CustomButton";
import Dropdown from "../../components/Form/Dropdown";
import MedicationInput from "../../components/Form/MedicationInput";
import TextField from "../../components/Form/TextField";
import { renderChannelIcon } from "../../components/modals/ModalChannel";
import { specialtyIconMap } from "../../constant/data/doctorDetails";
import { colors } from "../../constant/theme";
import { convertApiTimeToDisplayTime, formatTimeRange } from "../../utils/helper";
import { useI18n } from "../../i18n";

const MAX_FILES = 3;
// consultationChannels ids -> the channel names appointment cards understand
const channelTypes = { 1: "Call", 2: "Video", 3: "Chat" };

const duration = [
  { label: "1–3 days", value: "1-3 Days" },
  { label: "3–5 days", value: "3-5 Days" },
  { label: "5–7 days", value: "5-7 Days" },
  { label: "More than a week", value: "More than 7 days" },
];

export default function HealthConcern({ navigation, route }) {
  const { t, formatDate } = useI18n();
  const insets = useSafeAreaInsets();
  const [symptom, setSymptom] = useState("");
  const [durationValue, setDurationValue] = useState("");
  const [durationOpen, setDurationOpen] = useState(false);
  const [medications, setMedications] = useState([]);
  const [photoSymptom, setPhotoSymptom] = useState([]);

  const bookingDetails = route.params;
  const doctor = bookingDetails?.doctor;
  const channel = bookingDetails?.channel;
  const Icon = specialtyIconMap[doctor?.specialty];
  const start = convertApiTimeToDisplayTime(bookingDetails?.time);
  const isHealthFormValid = symptom.trim() !== "" && durationValue !== "";
  const { user } = useAuth();
  const { mutateAsync: createConsultation } = useCreateConsultation();
  const [isBooking, setIsBooking] = useState(false);

  const confirmBooking = async () => {
    setIsBooking(true);
    try {
      const attachments = [];
      for (const file of photoSymptom) {
        const uploaded = await uploadFile(user?._id, file);
        const url = uploaded && (await getFileURL(uploaded.path));
        if (url) attachments.push(url);
      }
      await createConsultation({
        doctorId: doctor?._id,
        startTime: bookingDetails?.time,
        consultationType: channelTypes[channel?.id] || "Video",
        symptoms: symptom.trim(),
        duration: durationValue,
        currentMedications: medications,
        attachments,
      });
      Alert.alert(t("Booking confirmed"));
      navigation.navigate("BottomTabs", { role: "patient" });
    } catch (error) {
      Alert.alert(t("Couldn't book this time"), error?.response?.data?.message || t("Try again."));
    } finally {
      setIsBooking(false);
    }
  };

  const pickFile = async () => {
    try {
      if (photoSymptom.length >= MAX_FILES) {
        Alert.alert(t("Three files at most"), t("Remove a file before adding another."));
        return;
      }
      const result = await DocumentPicker.getDocumentAsync({ type: "*/*", multiple: true });
      if (result.canceled) return;

      const validFiles = [];
      for (const asset of result.assets) {
        if (validFiles.length + photoSymptom.length >= MAX_FILES) {
          Alert.alert(t("Three files at most"), t("Only the first files were added."));
          break;
        }
        if (asset.size > 5 * 1024 * 1024) {
          Alert.alert(t("File too large"), t('"{name}" is over 5 MB.', { name: asset.name }));
          continue;
        }
        validFiles.push(asset);
      }
      if (validFiles.length > 0) setPhotoSymptom((prev) => [...prev, ...validFiles]);
    } catch (err) {
      console.log(err);
      Alert.alert(t("Couldn't attach the file"), t("Try again or pick a different file."));
    }
  };

  const removeFile = (index) => setPhotoSymptom((prev) => prev.filter((_, i) => i !== index));

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Booking recap */}
        <View className="bg-card rounded-[20px] overflow-hidden">
          <View className="flex-row items-center gap-3.5 p-4">
            <Avatar source={doctor?.profileUrl ? { uri: doctor.profileUrl } : require("../../assets/profile/profile_m.png")} size={48} radius={16} />
            <View className="flex-1">
              <Text className="text-[17px] font-semibold text-ink">{t("Dr. {name}", { name: doctor?.name })}</Text>
              <View className="flex-row items-center gap-1.5 mt-0.5">
                {Icon ? <Icon width={14} height={14} /> : null}
                <Text className="text-sm text-muted">{t(doctor?.specialty)}</Text>
              </View>
            </View>
          </View>
          <View className="flex-row border-t border-rule">
            <View className="flex-1 p-4 border-r border-rule">
              <Text className="text-sm text-muted">{formatDate(bookingDetails?.date?.date, "long")}</Text>
              <Text className="text-base font-semibold text-ink tabular-nums mt-0.5">
                {formatTimeRange(start)}
              </Text>
            </View>
            <View className="flex-1 p-4 flex-row items-center gap-2.5">
              {renderChannelIcon(channel?.iconName, channel?.iconLibrary, colors.primary, 20)}
              <Text className="flex-1 text-base font-semibold text-ink" numberOfLines={1}>
                {t(channel?.title?.trim())}
              </Text>
            </View>
          </View>
        </View>

        <Text className="text-[15px] leading-[22px] text-muted mt-6 mb-5">
          {t("Your doctor reads this before the call, so a few specifics help.")}
        </Text>

        <TextField
          label="What's bothering you?"
          placeholder="E.g. sore throat and a mild fever since Tuesday"
          multiline
          value={symptom}
          onChangeText={setSymptom}
        />

        <View className="mb-5" style={{ zIndex: 3000 }}>
          <Text className="text-sm font-semibold text-ink mb-2">{t("How long has this been going on?")}</Text>
          <Dropdown
            data={duration}
            open={durationOpen}
            setOpen={setDurationOpen}
            value={durationValue}
            zIndex={3000}
            setValue={setDurationValue}
            placeholder="Choose a duration"
          />
        </View>

        <MedicationInput
          medications={medications}
          onMedicationsChange={setMedications}
          initialValue="No"
          showTitle
          titleText="Are you taking any medication right now?"
        />

        <View className="mt-5">
          <View className="flex-row items-baseline justify-between mb-2">
            <Text className="text-sm font-semibold text-ink">{t("Photos")}</Text>
            <Text className="text-sm text-muted tabular-nums">
              {t("Optional · {count}/{max}", { count: photoSymptom.length, max: MAX_FILES })}
            </Text>
          </View>

          {photoSymptom.length > 0 && (
            <View className="bg-card rounded-[16px] mb-2.5 overflow-hidden">
              {photoSymptom.map((file, index) => (
                <View
                  key={`${file.name}-${index}`}
                  className={`flex-row items-center gap-3 px-4 py-3.5 ${index ? "border-t border-rule" : ""}`}
                >
                  <Ionicons name="image-outline" size={18} color={colors.muted} />
                  <Text numberOfLines={1} className="flex-1 text-[15px] text-ink">
                    {file.name}
                  </Text>
                  <Pressable
                    onPress={() => removeFile(index)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={t("Remove {name}", { name: file.name })}
                  >
                    <Ionicons name="close" size={20} color={colors.muted} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          {photoSymptom.length < MAX_FILES && (
            <Pressable
              onPress={pickFile}
              accessibilityRole="button"
              accessibilityLabel={t("Attach a photo")}
              className="flex-row items-center gap-4 px-4 py-4 rounded-[16px] border border-dashed border-faint bg-card active:bg-primary-wash"
            >
              <View className="w-10 h-10 rounded-xl bg-primary-wash items-center justify-center">
                <Ionicons name="camera-outline" size={20} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-[15px] font-semibold text-ink">{t("Attach a photo")}</Text>
                <Text className="text-sm text-muted mt-0.5">{t("A rash, a wound, a test result. Up to 5 MB each.")}</Text>
              </View>
            </Pressable>
          )}
        </View>
      </ScrollView>

      <View style={{ paddingBottom: insets.bottom + 8 }} className="px-5 pt-3 border-t border-rule bg-background">
        <CustomButton
          title="Confirm booking"
          disabled={!isHealthFormValid || isBooking}
          onPress={confirmBooking}
        />
      </View>
    </View>
  );
}
