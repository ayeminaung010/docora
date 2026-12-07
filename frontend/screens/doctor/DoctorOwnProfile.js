import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useFetchDoctor,
  useUpdateDoctorProfile,
} from "../../api/hooks/useDoctorData";
import { InfoSection, ProfileHeader, SettingCard } from "../../components/Card/ProfileEditCard";
import EmptyState from "../../components/UI/EmptyState";
import ContactEditModal from "../../components/modals/ContactEditModal";
import LogoutModal from "../../components/modals/LogOutModal";
import ProfessionalModal from "../../components/modals/ProfessionalModal";
import ProfileEditModal from "../../components/modals/ProfileEditModal";
import { useAuth } from "../../components/Providers/AuthProvider";
import {
  experienceYears,
  specialtyRole,
} from "../../constant/data/doctorDetails";
import { gender } from "./../../constant/data/patientDetails";
import { getFileURL, uploadFile } from "../../utils/fileUpload";
import { colors } from "../../constant/theme";

const getContactInfoConfig = (c) => [
  { id: "email", title: "Email", icon: { name: "mail-outline", library: "Ionicons" }, value: c.email || "Not added" },
  { id: "phone", title: "Phone", icon: { name: "call-outline", library: "Ionicons" }, value: c.phone || "Not added" },
  { id: "address", title: "Address", icon: { name: "home-outline", library: "Ionicons" }, value: c.address || "Not added" },
];

const getProfessionalInfoConfig = (p) => [
  { id: "exp", title: "Experience", icon: { name: "time-outline", library: "Ionicons" }, value: p.experience ? `${p.experience} years` : "Not added" },
  { id: "special", title: "Specialty", icon: { name: "medkit-outline", library: "Ionicons" }, value: p.specialty || "Not added" },
  { id: "work", title: "Works at", icon: { name: "business-outline", library: "Ionicons" }, value: p.workPlace || "Not added" },
  { id: "graduate", title: "Studied at", icon: { name: "school-outline", library: "Ionicons" }, value: p.graduated || "Not added" },
];

export default function DoctorOwnProfile({ navigation, session }) {
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [isUploading, setIsUploading] = useState(false); // file upload loading
  const [uploadProgress, setUploadProgress] = useState(0);

  // Modal states
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [professionalModalVisible, setProfessionalModalVisible] =
    useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const { session: auth, logout } = useAuth();
  const { data: doctor, isLoading, isError, error } = useFetchDoctor(auth);
  const {
    mutate: updateProfile,
    mutateAsync: updateProfileAsync,
    isPending: isUpdating,
    error: updateError,
  } = useUpdateDoctorProfile();

  // Form states - Initialize with empty values first
  const [profileData, setProfileData] = useState({
    name: "",
    age: "",
    gender: "",
  });

  const [contactData, setContactData] = useState({
    email: "",
    phone: "",
    address: "",
  });

  const [professionalData, setProfessionalData] = useState({
    experience: "",
    specialty: "",
    workPlace: "",
    graduated: "",
  });

  // Update states when doctor data is loaded
  useEffect(() => {
    if (doctor?.data) {
      const doctorData = doctor.data;

      setProfileData({
        name: doctorData.name || "",
        age: doctorData.age || "",
        gender: doctorData.gender || "",
      });

      setContactData({
        email: doctorData.email || "",
        phone: doctorData.phoneNumber || "",
        address: doctorData.address || "",
      });

      setProfessionalData({
        experience: doctorData.yearOfExp || "",
        specialty: doctorData.specialty || "",
        workPlace: doctorData.workPlace || doctorData.currentWorkPlace || "",
        graduated: doctorData.graduateSchool || doctorData.education || "",
      });

      // Set profile photo if available - Use profile_url from database
      if (doctorData.profile_url) {
        setProfilePhoto({ uri: doctorData.profileUrl });
      }

      if (
        doctorData.profileUrl &&
        typeof doctorData.profileUrl === "string" &&
        doctorData.profileUrl.trim() !== "" &&
        (doctorData.profileUrl.startsWith("http://") ||
          doctorData.profileUrl.startsWith("https://"))
      ) {
        setProfilePhoto({ uri: doctorData.profileUrl.trim() });
      } else {
        setProfilePhoto(null); // Reset to null if invalid URL
      }
    }
  }, [doctor?.data]);

  const [genderOpen, setGenderOpen] = React.useState(false);
  const [birthOpen, setBirthOpen] = React.useState(false);
  const [experienceOpen, setExperienceOpen] = React.useState(false);
  const [specialtyOpen, setSpecialtyOpen] = React.useState(false);

  // Form handlers
  const handleProfileChange = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const handleContactChange = (field, value) => {
    setContactData((prev) => ({ ...prev, [field]: value }));
  };

  const handleProfessionalChange = (field, value) => {
    setProfessionalData((prev) => ({ ...prev, [field]: value }));
  };

  const handleProfileSubmit = (modalData = null) => {
    const currentData = modalData || profileData;

    const updatePayload = {
      name: currentData.name,
      gender: currentData.gender,
    };

    // Only include profile_url if we have a valid URL
    if (profilePhoto?.uri && profilePhoto.uri.startsWith("http")) {
      updatePayload.profile_url = profilePhoto.uri;
    }

    // Only include dateOfBirth and age if birthday is actually provided
    if (currentData.birthday) {
      // Calculate age from birthday
      const today = new Date();
      const birthDate = new Date(currentData.birthday);
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        calculatedAge--;
      }

      updatePayload.dateOfBirth = new Date(currentData.birthday).toISOString();
      updatePayload.age = calculatedAge;
    }

    Object.keys(updatePayload).forEach(
      (key) => updatePayload[key] === undefined && delete updatePayload[key]
    );

    // console.log("Doctor Profile Update Payload:", updatePayload);

    updateProfile(updatePayload, {
      onSuccess: (data) => {
        setProfileModalVisible(false);
        Alert.alert("Success", "Profile updated successfully!");

        if (data?.data) {
          const doctorData = data.data;
          setProfileData({
            name: doctorData.name || currentData.name,
            age: doctorData.age || currentData.age,
            gender: doctorData.gender || currentData.gender,
            birthday: doctorData.dateOfBirth || currentData.birthday,
          });

          // Update profile photo state with the saved URL
          if (doctorData.profile_url) {
            setProfilePhoto({ uri: doctorData.profile_url });
          }
        }
      },
      onError: (error) => {
        console.error("Doctor profile update error:", error);
        Alert.alert("Error", "Failed to update profile. Please try again.");
      },
    });
  };

  const handleContactSubmit = (modalData = null) => {
    const currentData = modalData || contactData;

    const updatePayload = {
      email: currentData.email || undefined,
      phone: currentData.phone || undefined,
      address: currentData.address || undefined,
    };

    Object.keys(updatePayload).forEach(
      (key) =>
        (!updatePayload[key] || updatePayload[key].trim() === "") &&
        delete updatePayload[key]
    );

    // console.log("Doctor Contact Update Payload:", updatePayload);

    updateProfile(updatePayload, {
      onSuccess: (data) => {
        setContactModalVisible(false);
        Alert.alert("Success", "Contact information updated successfully!");

        if (data?.data) {
          const doctorData = data.data;
          setContactData({
            email: doctorData.email || currentData.email,
            phone:
              doctorData.phoneNumber || doctorData.phone || currentData.phone,
            address: doctorData.address || currentData.address,
          });
        }
      },
      onError: (error) => {
        console.error("Doctor contact update error:", error);
        Alert.alert(
          "Error",
          "Failed to update contact information. Please try again."
        );
      },
    });
  };

  const handleProfessionalSubmit = (modalData = null) => {
    const currentData = modalData || professionalData;

    const updatePayload = {
      yearOfExperience: currentData.experience || undefined,
      specialty: currentData.specialty || undefined,
      workPlace: currentData.workPlace || undefined,
      graduateSchool: currentData.graduated || undefined,
    };

    // Remove empty/undefined fields
    Object.keys(updatePayload).forEach(
      (key) =>
        (!updatePayload[key] || updatePayload[key].trim() === "") &&
        delete updatePayload[key]
    );

    // console.log("Doctor Professional Update Payload:", updatePayload);

    updateProfile(updatePayload, {
      onSuccess: (data) => {
        setProfessionalModalVisible(false);
        Alert.alert(
          "Success",
          "Professional information updated successfully!"
        );

        if (data?.data) {
          const doctorData = data.data;
          setProfessionalData({
            experience: doctorData.yearOfExp || currentData.experience,
            specialty: doctorData.specialty || currentData.specialty,
            workPlace:
              doctorData.workPlace ||
              doctorData.currentWorkPlace ||
              currentData.workPlace,
            graduated:
              doctorData.graduateSchool ||
              doctorData.education ||
              currentData.graduated,
          });
        }
      },
      onError: (error) => {
        console.error("Doctor professional update error:", error);
        Alert.alert(
          "Error",
          "Failed to update professional information. Please try again."
        );
      },
    });
  };

  const handleLogout = async () => {
    await logout();
  };

  // Image upload function
  const uploadImageToSupabase = async (asset) => {
    const userId = auth?.user?._id;
    if (!userId) {
      throw new Error("User ID not found");
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Upload file to Supabase - using 'avatars' bucket for profile images
      const uploadedData = await uploadFile(userId, asset, "avatars");
      clearInterval(progressInterval);

      if (!uploadedData?.path) {
        throw new Error("Upload failed - no path returned");
      }

      // Get the public URL
      const publicUrl = await getFileURL(uploadedData.path, "avatars");

      if (
        !publicUrl ||
        typeof publicUrl !== "string" ||
        publicUrl.trim() === ""
      ) {
        throw new Error("Failed to get valid public URL");
      }

      setUploadProgress(100);
      console.log("File available at:", publicUrl);

      // Validate URL before setting
      const cleanUrl = publicUrl.trim();
      if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")) {
        // Update the profile photo state immediately with the new URL
        setProfilePhoto({ uri: cleanUrl });

        // Update the profile in the database with the new image URL
        const updatePayload = { profile_url: cleanUrl };

        await updateProfileAsync(updatePayload);

        Alert.alert("Success", "Profile picture updated successfully!");
      } else {
        throw new Error("Invalid URL format received");
      }
    } catch (error) {
      console.error("Upload profile error:", error);
      Alert.alert("Error", `Failed to upload image: ${error.message}`);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  // Image picker functions
  const pickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Sorry, we need camera roll permissions to select a profile photo."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];

        // Check file size
        if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
          Alert.alert(
            "File Too Large",
            "Please select an image smaller than 5MB."
          );
          return;
        }

        // Prepare asset object for upload
        const fileAsset = {
          uri: asset.uri,
          name: asset.fileName || "profile_photo.jpg",
          type: asset.mimeType || "image/jpeg",
          size: asset.fileSize,
        };

        // Upload the image
        await uploadImageToSupabase(fileAsset);
      }
    } catch (error) {
      console.error("Pick image error:", error);
      Alert.alert("Error", "Failed to pick image. Please try again.");
    }
  };

  const pickImageFromCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Sorry, we need camera permissions to take a photo."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];

        // Check file size
        if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
          Alert.alert(
            "File Too Large",
            "Please take a photo with smaller file size."
          );
          return;
        }

        // Prepare asset object for upload
        const fileAsset = {
          uri: asset.uri,
          name: asset.fileName || "profile_photo.jpg",
          type: asset.mimeType || "image/jpeg",
          size: asset.fileSize,
        };

        // Upload the image
        await uploadImageToSupabase(fileAsset);
      }
    } catch (error) {
      console.error("Camera pick error:", error);
      Alert.alert("Error", "Failed to take photo. Please try again.");
    }
  };

  const showImageOptions = () => {
    Alert.alert("Profile photo", undefined, [
      { text: "Take photo", onPress: pickImageFromCamera },
      { text: "Choose from library", onPress: pickImage },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const insets = useSafeAreaInsets();

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 bg-background justify-center">
        <EmptyState tone="danger" icon="cloud-offline-outline" title="Couldn't load your profile" body={error?.message || "Check your connection and try again."} />
      </View>
    );
  }

  const meta = [professionalData.specialty, profileData.age ? `${profileData.age} years` : null].filter(Boolean).join(", ");

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Text accessibilityRole="header" className="font-display text-[30px] leading-9 text-ink">
          Profile
        </Text>

        <ProfileHeader
          name={`Dr. ${profileData.name || ""}`.trim()}
          meta={meta}
          photoUri={profilePhoto?.uri}
          uploading={isUploading}
          progress={uploadProgress}
          onPhotoPress={showImageOptions}
          onEdit={() => setProfileModalVisible(true)}
        />

        <InfoSection title="Contact details" config={getContactInfoConfig(contactData)} onEdit={() => setContactModalVisible(true)} />
        <InfoSection title="Professional details" config={getProfessionalInfoConfig(professionalData)} onEdit={() => setProfessionalModalVisible(true)} />
        <SettingCard onLogoutPress={() => setLogoutModalVisible(true)} />
      </ScrollView>

      {/* Modals */}
      <ProfileEditModal
        visible={profileModalVisible}
        onClose={() => setProfileModalVisible(false)}
        formData={profileData}
        onFormChange={handleProfileChange}
        onSubmit={handleProfileSubmit}
        genderOptions={gender}
        genderOpen={genderOpen}
        setGenderOpen={setGenderOpen}
        birthOpen={birthOpen}
        setBirthOpen={setBirthOpen}
        userType="doctor"
        isLoading={isUpdating}
      />

      <ProfessionalModal
        visible={professionalModalVisible}
        onClose={() => setProfessionalModalVisible(false)}
        formData={professionalData}
        onFormChange={handleProfessionalChange}
        onSubmit={handleProfessionalSubmit}
        experienceOptions={experienceYears}
        experienceOpen={experienceOpen}
        setExperienceOpen={setExperienceOpen}
        specialtyOptions={specialtyRole}
        specialtyOpen={specialtyOpen}
        setSpecialtyOpen={setSpecialtyOpen}
        isLoading={isUpdating}
      />

      <ContactEditModal
        visible={contactModalVisible}
        onClose={() => setContactModalVisible(false)}
        formData={contactData}
        onFormChange={handleContactChange}
        onSubmit={handleContactSubmit}
        isLoading={isUpdating}
      />

      <LogoutModal
        visible={logoutModalVisible}
        onClose={() => setLogoutModalVisible(false)}
        onConfirmLogout={handleLogout}
      />
    </View>
  );
}
