import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProfileEditModal from "../../components/modals/ProfileEditModal";
import ContactEditModal from "../../components/modals/ContactEditModal";
import MedicalEditModal from "../../components/modals/MedicalEditModal";
import { InfoSection, ProfileHeader, SettingCard } from "../../components/Card/ProfileEditCard";
import {
  gender,
  bloodType,
  allergy,
  chronical,
} from "./../../constant/data/patientDetails";
import LogoutModal from "../../components/modals/LogOutModal";
import {
  useFetchUser,
  useUpdatePatientProfile,
} from "../../api/hooks/usePatientData";
import { useAuth } from "../../components/Providers/AuthProvider";
import { getFileURL, uploadFile } from "../../utils/fileUpload";
import { colors } from "../../constant/theme";
import EmptyState from "../../components/UI/EmptyState";

const listOrNone = (arr) => (arr && arr.length > 0 ? arr.join(", ") : "None");

const getMedicalInfoConfig = (m) => [
  { id: "bloodType", title: "Blood type", icon: { name: "water-outline", library: "Ionicons" }, value: m.bloodType || "Not added" },
  { id: "allergies", title: "Allergies", icon: { name: "alert-circle-outline", library: "Ionicons" }, value: listOrNone(m.allergies) },
  { id: "chronic", title: "Long-term conditions", icon: { name: "pulse-outline", library: "Ionicons" }, value: listOrNone(m.chronic) },
  { id: "medications", title: "Current medication", icon: { name: "medkit-outline", library: "Ionicons" }, value: m.medications || "None" },
];

const getContactInfoConfig = (c) => [
  { id: "email", title: "Email", icon: { name: "mail-outline", library: "Ionicons" }, value: c.email || "Not added" },
  { id: "phone", title: "Phone", icon: { name: "call-outline", library: "Ionicons" }, value: c.phone || "Not added" },
  { id: "address", title: "Address", icon: { name: "home-outline", library: "Ionicons" }, value: c.address || "Not added" },
];

export default function PatientOwnProfile({ navigation, session }) {
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [isUploading, setIsUploading] = useState(false); // file upload loading
  const [uploadProgress, setUploadProgress] = useState(0);

  // Modal states
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [medicalModalVisible, setMedicalModalVisible] = useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const { session: auth, logout } = useAuth();

  const { data: user, isLoading, isError, error } = useFetchUser(auth);
  const {
    mutate: updateProfile,
    mutateAsync: updateProfileAsync,
    isPending: isUpdating,
    error: updateError,
  } = useUpdatePatientProfile();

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

  const [medicalData, setMedicalData] = useState({
    bloodType: "",
    allergies: [],
    chronic: [],
    medications: "",
  });
  // Update states when user data is loaded
  useEffect(() => {
    if (user?.data) {
      const userData = user.data;

      setProfileData({
        name: userData.name || "",
        age: userData.age || "",
        gender: userData.gender || "",
      });

      setContactData({
        email: userData.email || "",
        phone: userData.phoneNumber || "",
        address: userData.address || "",
      });

      setMedicalData({
        bloodType: userData.bloodType || "",
        allergies: userData.allergies || [],
        chronic: userData.chronicConditions || [],
        medications: userData.currentMedications || "",
      });

      // Set profile photo if available
      if (userData.profileUrl) {
        setProfilePhoto({ uri: userData.profileUrl });
      }
    }
  }, [user?.data]);

  const [genderOpen, setGenderOpen] = React.useState(false);
  const [bloodTypeOpen, setBloodTypeOpen] = React.useState(false);
  const [allergyOpen, setAllergyOpen] = React.useState(false);
  const [chronicOpen, setChronicOpen] = React.useState(false);
  const [birthOpen, setBirthOpen] = React.useState(false);

  const handleLogout = async () => {
    await logout();
  };

  // Image picker functions
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Sorry, we need camera roll permissions to select a profile photo."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      // mediaTypes:  ImagePicker.MediaType.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: false,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        Alert.alert(
          "File Too Large",
          "Please select an image smaller than 5MB."
        );
        return;
      }
      setProfilePhoto({
        uri: asset.uri,
        name: asset.fileName || "profile_photo.jpg",
        type: asset.mimeType || "image/jpeg",
        size: asset.fileSize,
      });
      const fileAsset = {
        uri: asset.uri,
        name: asset.fileName || "profile_photo.jpg",
        type: asset.mimeType || "image/jpeg",
        size: asset.fileSize,
      };

      console.log("fileAsset ->>>", fileAsset);

      // Upload the image
      await uploadImageToSupabase(fileAsset);
    }
  };

  const pickImageFromCamera = async () => {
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
      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        Alert.alert(
          "File Too Large",
          "Please take a photo with smaller file size."
        );
        return;
      }
      setProfilePhoto({
        uri: asset.uri,
        name: asset.fileName || "profile_photo.jpg",
        type: asset.mimeType || "image/jpeg",
        size: asset.fileSize,
      });

      const fileAsset = {
        uri: asset.uri,
        name: asset.fileName || "profile_photo.jpg",
        type: asset.mimeType || "image/jpeg",
        size: asset.fileSize,
      };
      console.log("fileAsset", fileAsset);
      // Upload the image
      await uploadImageToSupabase(fileAsset);
    }
  };

  const showImageOptions = () => {
    Alert.alert("Profile photo", undefined, [
      { text: "Take photo", onPress: pickImageFromCamera },
      { text: "Choose from library", onPress: pickImage },
      { text: "Cancel", style: "cancel" },
    ]);
  };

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

  // Form handlers
  const handleProfileChange = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const handleContactChange = (field, value) => {
    setContactData((prev) => ({ ...prev, [field]: value }));
  };

  const handleMedicalChange = (field, value) => {
    setMedicalData((prev) => ({ ...prev, [field]: value }));
  };

  // Submit handlers

  // Fixed handleProfileSubmit function in PatientOwnProfile.jsx

  const handleProfileSubmit = (modalData = null) => {
    // Use modalData if provided (from modal), otherwise use current profileData
    const currentData = modalData || profileData;

    // Prepare update payload - use exact field names that backend expects
    const updatePayload = {
      name: currentData.name,
      gender: currentData.gender,
      profile_url: profilePhoto?.uri || undefined,
    };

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

    // console.log("Profile Update Payload:", updatePayload);

    updateProfile(updatePayload, {
      onSuccess: (data) => {
        setProfileModalVisible(false);
        Alert.alert("Success", "Profile updated successfully!");

        if (data?.data) {
          const userData = data.data;
          setProfileData({
            name: userData.name || currentData.name,
            age: userData.age || currentData.age,
            gender: userData.gender || currentData.gender,
            birthday: userData.dateOfBirth || currentData.birthday,
          });
        }
      },
      onError: (error) => {
        console.error("Profile update error:", error);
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

    // console.log("Contact Update Payload:", updatePayload);

    updateProfile(updatePayload, {
      onSuccess: (data) => {
        setContactModalVisible(false);
        Alert.alert("Success", "Contact information updated successfully!");

        if (data?.data) {
          const userData = data.data;
          setContactData({
            email: userData.email || currentData.email,
            phone: userData.phoneNumber || currentData.phone,
            address: userData.address || currentData.address,
          });
        }
      },
      onError: (error) => {
        console.error("Contact update error:", error);
        Alert.alert(
          "Error",
          "Failed to update contact information. Please try again."
        );
      },
    });
  };

  const handleMedicalSubmit = (modalData = null) => {
    const currentData = modalData || medicalData;

    const updatePayload = {
      bloodType: currentData.bloodType || undefined,
      allergies:
        currentData.allergies && currentData.allergies.length > 0
          ? currentData.allergies
          : undefined,
      chronicConditions:
        currentData.chronic && currentData.chronic.length > 0
          ? currentData.chronic
          : undefined,
      currentMedications: currentData.medications || undefined,
    };

    Object.keys(updatePayload).forEach((key) => {
      if (
        !updatePayload[key] ||
        (Array.isArray(updatePayload[key]) && updatePayload[key].length === 0)
      ) {
        delete updatePayload[key];
      }
    });

    // console.log("Medical Update Payload:", updatePayload);

    updateProfile(updatePayload, {
      onSuccess: (data) => {
        setMedicalModalVisible(false);
        Alert.alert("Success", "Medical information updated successfully!");

        if (data?.data) {
          const patientData = data.data;
          setMedicalData({
            bloodType: patientData.bloodType || currentData.bloodType,
            allergies: patientData.allergies || currentData.allergies,
            chronic: patientData.chronicConditions || currentData.chronic,
            medications:
              patientData.currentMedications || currentData.medications,
          });
        }
      },
      onError: (error) => {
        console.error("Medical update error:", error);
        Alert.alert(
          "Error",
          "Failed to update medical information. Please try again."
        );
      },
    });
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

  const meta = [profileData.age ? `${profileData.age} years` : null, profileData.gender].filter(Boolean).join(", ");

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
          name={profileData.name || "Your name"}
          meta={meta}
          photoUri={profilePhoto?.uri}
          uploading={isUploading}
          progress={uploadProgress}
          onPhotoPress={showImageOptions}
          onEdit={() => setProfileModalVisible(true)}
        />

        <InfoSection title="Contact details" config={getContactInfoConfig(contactData)} onEdit={() => setContactModalVisible(true)} />
        <InfoSection title="Medical details" config={getMedicalInfoConfig(medicalData)} onEdit={() => setMedicalModalVisible(true)} />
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
        userType="patient"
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

      <MedicalEditModal
        visible={medicalModalVisible}
        onClose={() => setMedicalModalVisible(false)}
        formData={medicalData}
        onFormChange={handleMedicalChange}
        onSubmit={handleMedicalSubmit}
        bloodTypeOptions={bloodType}
        bloodTypeOpen={bloodTypeOpen}
        setBloodTypeOpen={setBloodTypeOpen}
        allergyOptions={allergy}
        allergyOpen={allergyOpen}
        setAllergyOpen={setAllergyOpen}
        chronicOptions={chronical}
        chronicOpen={chronicOpen}
        setChronicOpen={setChronicOpen}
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
