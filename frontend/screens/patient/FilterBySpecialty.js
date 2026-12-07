import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import {
    useSafeAreaInsets
} from "react-native-safe-area-context";
// Import the correct hook
import { useFilterBySpecialty, useSearchBySpecialtyAndName } from "../../api/hooks/useDoctorData";
import PopularDoctorsCard, { DoctorListSkeleton } from "../../components/Card/PopularDoctorsCard";
import SearchField from "../../components/Form/SearchField";
import EmptyState from "../../components/UI/EmptyState";
import { BackButton } from "../../components/UI/Header";
import { specialtyIconMap } from "../../constant/data/doctorDetails";
import { useI18n } from "../../i18n";

export default function FilterBySpecialty({ navigation, route }) {
  const { t } = useI18n();
    const { specialty } = route.params;
    
    const [search, setSearch] = useState("");
    const [doctorList, setDoctorList] = useState([]);

        const normalizeDoctor = (item = {}, idx = 0) => {
                const id = item?._id || item?.userId?._id || idx;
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

                const specialtyVal =
                    item.specialty ||
                    item.specialization ||
                    item.userId?.specialty ||
                    item.userId?.specialization ||
                    "";

                const rating = item.averageRating ?? item.rating ?? item.userId?.averageRating ?? item.userId?.rating ?? "-";

                return { ...item, _id: id, name, profileUrl, specialty: specialtyVal, averageRating: rating };
        };


    const { mutate, data: doctors, isPending: isLoading, isError } = useFilterBySpecialty();
    useEffect(() => {
        if (specialty) {
            mutate(specialty);
        }
    }, [specialty, mutate]);

    useEffect(() => {
        if (Array.isArray(doctors)) {
            setDoctorList(doctors.map((item, idx) => normalizeDoctor(item, idx)));

        }
    }, [doctors]);

    const insets = useSafeAreaInsets();

    const { mutate: searchBySpecialtyAndName, isPending: isSearching } = useSearchBySpecialtyAndName();

    const performSearch = (term) => {
        const value = term.trim();
        if (!value) {
            setDoctorList(doctors || []);
            return;
        }

        searchBySpecialtyAndName(
            { specialty, name: value },
            {
                onSuccess: (data) => {
                    const normalized = (data ?? []).map((item, idx) => normalizeDoctor(item, idx));
                    setDoctorList(normalized);
                },
                onError: (error) => {
                    const message = error?.response?.data?.message || error?.message || t("Search failed");
                    Alert.alert(t("Unable to search"), message);
                },
            }
        );
    };

    const handleSearch = () => {
        performSearch(search);
    };

    useEffect(() => {
        const term = search.trim();

        if (!term) {
            setDoctorList((doctors || []).map((item, idx) => normalizeDoctor(item, idx)));
            return undefined;
        }

        const timer = setTimeout(() => {
            performSearch(term);
        }, 300);

        return () => clearTimeout(timer);
    }, [search, doctors]);

    const Icon = specialtyIconMap[specialty];
    const loading = isLoading || isSearching;
    const term = search.trim();

    return (
        <View style={{ flex: 1, paddingTop: insets.top + 8 }} className="bg-background">
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <BackButton onPress={() => navigation.goBack()} />
                <View className="flex-row items-center gap-3 mt-5 mb-4">
                    {Icon ? (
                        <View className="w-12 h-12 rounded-2xl bg-card items-center justify-center">
                            <Icon width={28} height={28} />
                        </View>
                    ) : null}
                    <Text accessibilityRole="header" className="flex-1 font-display text-[30px] leading-9 text-ink">
                        {specialty}
                    </Text>
                </View>

                <SearchField
                    placeholder="Search by name"
                    value={search}
                    onChangeText={setSearch}
                    onSubmitEditing={handleSearch}
                    className="mb-5"
                />

                {loading ? (
                    <DoctorListSkeleton />
                ) : isError ? (
                    <EmptyState
                        tone="danger"
                        icon="cloud-offline-outline"
                        title="Couldn't load doctors"
                        body="Check your connection, then go back and try again."
                    />
                ) : !doctorList || doctorList.length === 0 ? (
                    <EmptyState
                        icon="people-outline"
                        title={term ? t('No matches for "{term}"', { term }) : "No doctors here yet"}
                        body={term ? "Try a different name." : "We're adding doctors in this specialty. Check back soon."}
                    />
                ) : (
                    doctorList.map((item) => <PopularDoctorsCard key={item?._id || item?.userId?._id} item={item} />)
                )}
            </ScrollView>
        </View>
    );
}
