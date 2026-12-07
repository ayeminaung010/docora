import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFilterByName } from "../../api/hooks/useDoctorData";
import PopularDoctorsCard, { DoctorListSkeleton } from "../../components/Card/PopularDoctorsCard";
import SearchField from "../../components/Form/SearchField";
import EmptyState from "../../components/UI/EmptyState";
import { BackButton } from "../../components/UI/Header";
import { useI18n } from "../../i18n";

export default function SearchDoctor({ navigation, route }) {
  const { t } = useI18n();
  const initialQuery = route?.params?.initialQuery ?? "";
  const initialResults = route?.params?.results ?? [];

  const [search, setSearch] = useState(initialQuery);
  const [doctors, setDoctors] = useState(initialResults);

  const {
    mutate: searchByName,
    isPending: isSearching,
  } = useFilterByName();

  useEffect(() => {
    if (Array.isArray(initialResults) && initialResults.length) {
      setDoctors(initialResults);
    }
  }, [initialResults]);

  const normalizeDoctor = (item = {}, idx = 0) => {
    const name =
      item.name ||
      item.fullName ||
      item.doctorName ||
      item.userId?.name ||
      item.userId?.fullName ||
      item.userId?.doctorName || t("Unknown");

    const profileUrl =
      item.profileUrl ||
      item.profilePhoto ||
      item.image ||
      item.userId?.profileUrl ||
      item.userId?.profilePhoto ||
      item.userId?.image;

    const specialty =
      item.specialty ||
      item.specialization ||
      item.userId?.specialty ||
      item.userId?.specialization ||
      "";

    const rating = item.averageRating ?? item.rating ?? item.userId?.averageRating ?? item.userId?.rating ?? "-";

    const id = item?._id || item?.userId?._id || idx;

    return {
      ...item,
      _id: id,
      name,
      profileUrl,
      specialty,
      averageRating: rating,
    };
  };

  const performSearch = (term) => {
    const value = term.trim();
    if (!value) {
      setDoctors([]);
      return;
    }

    searchByName(value, {
      onSuccess: (data) => {
        console.log("SearchDoctor results", Array.isArray(data) ? data.length : 0, data);
        const normalized = (data ?? []).map((item, idx) => normalizeDoctor(item, idx));
        setDoctors(normalized);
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

  // Debounced search on typing
  useEffect(() => {
    const term = search.trim();

    // Clear results if input empty
    if (!term) {
      setDoctors([]);
      return undefined;
    }

    const timer = setTimeout(() => {
      performSearch(term);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const insets = useSafeAreaInsets();
  const term = search.trim();

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 8 }} className="bg-background">
      <View className="flex-row items-center gap-3 px-5 pb-3">
        <BackButton onPress={() => navigation.goBack()} />
        <SearchField
          className="flex-1"
          placeholder="Search by doctor's name"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          autoFocus={!initialQuery}
        />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {isSearching ? (
          <DoctorListSkeleton />
        ) : doctors?.length ? (
          <>
            <Text className="text-sm text-muted mb-3">
              {doctors.length} {doctors.length === 1 ? "doctor" : "doctors"} matching "{term}"
            </Text>
            {doctors.map((raw, idx) => {
              const item = normalizeDoctor(raw, idx);
              return <PopularDoctorsCard key={item?._id || idx} item={item} doctorId={item?._id} />;
            })}
          </>
        ) : term ? (
          <EmptyState
            icon="search-outline"
            title={t('No doctors named "{term}"', { term })}
            body="Check the spelling, or browse by specialty from the home screen."
          />
        ) : (
          <EmptyState icon="search-outline" title="Search for a doctor" body="Type a first or last name." />
        )}
      </ScrollView>
    </View>
  );
}
