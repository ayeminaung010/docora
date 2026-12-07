import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePopularDoctors , useFilterByName} from "../../api/hooks/useDoctorData";
import Logo from "../../assets/logo/docora_hospital.svg";
import PopularDoctorsCard, { DoctorListSkeleton } from "../../components/Card/PopularDoctorsCard";
import SpecialitiesShowCard from "../../components/Card/SpecialitiesShowCard";
import SearchField from "../../components/Form/SearchField";
import { useAuth } from "../../components/Providers/AuthProvider";
import EmptyState from "../../components/UI/EmptyState";
import {
  Cardiologist,
  Dentist,
  Dermatologist,
  GeneralPhysician,
  Pediatrician,
  Psychiatrist,
} from "../../constant/data/doctorDetails";
import { colors } from "../../constant/theme";
import { useI18n } from "../../i18n";

export default function PatientHome({ navigation }) {
  const { t } = useI18n();
  const { mutate: searchByName, isPending: isSearching } = useFilterByName();
  const performSearch = (term) => {
    const value = term.trim();
    if (!value) return;

    searchByName(value, {
      onSuccess: (data) => {
        console.log("Search results count", Array.isArray(data) ? data.length : 0, data);
        navigation.navigate("SearchDoctor", {
          results: data,
          initialQuery: value,
        });
      },
      onError: (error) => {
        const message = error?.response?.data?.message || error?.message || t("Search failed");
        Alert.alert(t("Unable to search"), message);
      },
    });
  };

  const handleSearch = () => {
    performSearch(search);
  };
  const specialty = [
    {
      id: 1,
      name: "General Physician",
      icon: <GeneralPhysician width={24} height={24} color={colors.primary} />,
    },
    {
      id: 2,
      name: "Dermatologist",
      icon: <Dermatologist width={24} height={24} color={colors.primary} />,
    },
    {
      id: 3,
      name: "Pediatrician",
      icon: <Pediatrician width={24} height={24} color={colors.primary} />,
    },
    {
      id: 4,
      name: "Dentist",
      icon: <Dentist width={24} height={24} color={colors.primary} />,
    },
    {
      id: 5,
      name: "Cardiologist",
      icon: <Cardiologist width={24} height={24} color={colors.primary} />,
    },
    {
      id: 6,
      name: "Psychiatrist",
      icon: <Psychiatrist width={24} height={24} color={colors.primary} />,
    },
  ];

  const [specialtyData, setspecialtyData] = useState(specialty);
  const [popularDoctors, setPopularDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(" ")[0];

  const popularDoctorsMutation = usePopularDoctors();

  const loadPopularDoctors = async () => {
    try {
      setPopularDoctors(await popularDoctorsMutation.mutateAsync());
    } catch (error) {
      console.log("Popular doctors failed to load", error?.message);
    }
  };

  useEffect(() => {
    loadPopularDoctors();
  }, []);

  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top }} className="bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between pt-3 pb-5">
          <Logo width={44} height={36} color={colors.primary} accessibilityLabel="Docora" />
          <Pressable
            onPress={() => navigation.navigate("Notifications")}
            accessibilityRole="button"
            accessibilityLabel={t("Notifications")}
            className="w-11 h-11 rounded-full bg-card border border-rule items-center justify-center active:opacity-70"
          >
            <Ionicons name="notifications-outline" size={20} color={colors.ink} />
          </Pressable>
        </View>

        {firstName ? <Text className="text-[15px] text-muted">{t("Hi, {name}", { name: firstName })}</Text> : null}
        <Text accessibilityRole="header" className="font-display text-[32px] leading-[38px] text-ink mb-4">
          {t("Find a doctor")}
        </Text>

        <SearchField
          placeholder="Search by doctor's name"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          editable={!isSearching}
        />

        <Text accessibilityRole="header" className="text-[17px] font-semibold text-ink mt-8 mb-3">
          {t("Browse by specialty")}
        </Text>
        <View className="bg-card rounded-[20px] overflow-hidden">
          <View className="flex-row flex-wrap -mr-px -mb-px">
            {specialtyData?.map((item) => (
              <SpecialitiesShowCard key={item.id} name={item.name} icon={item.icon} navigation={navigation} />
            ))}
          </View>
        </View>

        <Text accessibilityRole="header" className="text-[17px] font-semibold text-ink mt-8 mb-3">
          {t("Popular doctors")}
        </Text>
        {popularDoctorsMutation.isPending ? (
          <DoctorListSkeleton />
        ) : popularDoctorsMutation.isError ? (
          <View className="bg-card rounded-[20px] pb-6">
            <EmptyState
              tone="danger"
              icon="cloud-offline-outline"
              title="Couldn't load doctors"
              body="Check your connection, then try again."
              className="pb-4"
            />
            <Pressable onPress={loadPopularDoctors} accessibilityRole="button" className="self-center px-4 h-10 justify-center">
              <Text className="text-[15px] font-semibold text-primary">{t("Try again")}</Text>
            </Pressable>
          </View>
        ) : popularDoctors.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="No doctors listed yet"
            body="Browse a specialty above, or search for a doctor you know."
            className="bg-card rounded-[20px]"
          />
        ) : (
          popularDoctors.map((item) => <PopularDoctorsCard key={item?._id || item?.userId?._id} item={item} />)
        )}
      </ScrollView>
    </View>
  );
}
