import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import * as DocumentPicker from "expo-document-picker";
import { useVerifyIdentity } from "../../api/hooks/useDoctorData";
import CustomButton from "../../components/Buttons/CustomButton";
import Dropdown from "../../components/Form/Dropdown";
import TextField from "../../components/Form/TextField";
import LoadingOverlay from "../../components/Loading/LoadingOverlay";
import { countries } from "../../constant/data/countries";
import {
  experienceYears,
  specialtyRole,
} from "../../constant/data/doctorDetails";
import { deleteFile, getFileURL, uploadFile } from "../../utils/fileUpload";
import { useAuth } from "../../components/Providers/AuthProvider";
import { colors } from "../../constant/theme";

// Upload slot for one verification document: empty, uploading, or attached.
const UploadTile = ({ label, icon, file, uploading, progress, deleting, busy, onPick, onRemove }) => (
  <View className="mb-5">
    <Text className="text-sm font-semibold text-ink mb-2">{label}</Text>
    {file ? (
      <View className="flex-row items-center gap-3 bg-card border border-rule rounded-[14px] px-4 py-3.5">
        <Ionicons name="checkmark-circle" size={20} color={colors.success} />
        <Text numberOfLines={1} className="flex-1 text-[15px] text-ink">
          {file.name}
        </Text>
        <Pressable onPress={onPick} disabled={busy} hitSlop={8} accessibilityRole="button">
          <Text className="text-[15px] font-semibold text-primary">Replace</Text>
        </Pressable>
        <Pressable onPress={onRemove} disabled={busy} hitSlop={8} accessibilityRole="button">
          {deleting ? (
            <ActivityIndicator size="small" color={colors.danger} />
          ) : (
            <Text className="text-[15px] font-semibold text-danger">Remove</Text>
          )}
        </Pressable>
      </View>
    ) : (
      <Pressable
        onPress={onPick}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={`Upload ${label}`}
        className="flex-row items-center gap-4 px-4 py-5 rounded-[16px] border border-dashed border-faint bg-card active:bg-primary-wash"
      >
        <View className="w-11 h-11 rounded-xl bg-primary-wash items-center justify-center">
          <Ionicons name={icon} size={22} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-[15px] font-semibold text-ink">Choose a file</Text>
          <Text className="text-sm text-muted mt-0.5">PDF, JPG or PNG, up to 5 MB</Text>
        </View>
      </Pressable>
    )}
    {uploading && <LoadingOverlay message={`Uploading ${label.toLowerCase()}…`} progress={progress} />}
  </View>
);

const VerifyIdentity = ({ navigation }) => {
  const [licenseNo, setlicenseNo] = useState("US-MED-84321A");
  const [countryValue, setCountryValue] = useState(null);
  const [specialtyValue, setSpecialtyValue] = useState(null);
  const [yearOfExperience, setYearOfExperience] = useState(null);
  const [medicalCertificate, setMedicalCertificate] = useState(null);
  const [governmentId, setGovernmentId] = useState(null);

  const [countryOpen, setCountryOpen] = useState(false);
  const [specialtyOpen, setSpecialtyOpen] = useState(false);
  const [experienceOpen, setExperienceOpen] = useState(false);

  const [isUploading, setIsUploading] = useState(false); // file upload loading
  const [uploadingFile, setUploadingFile] = useState(null); // Track which file is uploading
  const [uploadProgress, setUploadProgress] = useState(0);

  // Deleting states
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletingFile, setDeletingFile] = useState(null);

  const [medicalCertificateUrl, setMedicalCertificateUrl] = useState(null);
  const [governmentIdUrl, setGovernmentIdUrl] = useState(null);
  const [medicalCertificatePath, setMedicalCertificatePath] = useState(null);
  const [governmentIdPath, setGovernmentIdPath] = useState(null);
  const { mutate, isLoading } = useVerifyIdentity();
  const { session, setSession } = useAuth();

  const isFormValid =
    licenseNo !== "" &&
    countryValue !== null &&
    specialtyValue !== null &&
    yearOfExperience !== null &&
    medicalCertificate !== null &&
    governmentId !== null;

  const handleDropdownOpen = (dropdownName) => {
    switch (dropdownName) {
      case "country":
        setCountryOpen(true);
        setSpecialtyOpen(false);
        setExperienceOpen(false);
        break;
      case "specialty":
        setSpecialtyOpen(true);
        setCountryOpen(false);
        setExperienceOpen(false);
        break;
      case "experience":
        setExperienceOpen(true);
        setCountryOpen(false);
        setSpecialtyOpen(false);
        break;
      default:
        setCountryOpen(false);
        setSpecialtyOpen(false);
        setExperienceOpen(false);
    }
  };

  // file upload
  const pickFile = async (fileType) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        multiple: false,
      });

      if (!result.canceled) {
        const asset = result.assets[0];

        if (asset.size > 5 * 1024 * 1024) {
          alert("File is too large! Maximum size is 5MB.");
          return;
        }

        // Set loading states
        setIsUploading(true);
        setUploadingFile(fileType);
        setUploadProgress(0);
        try {
          const userId = session?.user?._id; // Replace with actual user ID

          const progressInterval = setInterval(() => {
            setUploadProgress((prev) => {
              if (prev >= 90) {
                clearInterval(progressInterval);
                return 90;
              }
              return prev + 10;
            });
          }, 200);

          const uploadedData = await uploadFile(userId, asset);
          clearInterval(progressInterval);
          setUploadProgress(100);
          if (uploadedData) {
            const publicUrl = getFileURL(uploadedData.path);
            console.log("File available at:", publicUrl);

            // Update state based on file type
            if (fileType === "medical_certificate") {
              setMedicalCertificate(asset);
              setMedicalCertificateUrl(publicUrl);
              setMedicalCertificatePath(uploadedData.path);
            } else if (fileType === "government_id") {
              setGovernmentId(asset);
              setGovernmentIdUrl(publicUrl);
              setGovernmentIdPath(uploadedData.path);
            }

            setTimeout(() => {
              setIsUploading(false);
              setUploadingFile(null);
              setUploadProgress(0);
            }, 500);
          } else {
            throw new Error("Upload failed, returned data was null.");
          }
        } catch (uploadError) {
          console.error("Upload error:", uploadError);
          alert("Error uploading file: " + uploadError.message);
        } finally {
          setIsUploading(false);
        }
      }
    } catch (err) {
      console.log(err);
      alert("Error while uploading file", err);
    }
  };

  const removeFileHandler = async (fileType) => {
    setIsDeleting(true);
    setDeletingFile(fileType);
    if (fileType === "medical_certificate") {
      if (medicalCertificatePath) {
        const result = await deleteFile(medicalCertificatePath);
        if (result.success) {
          console.log("Medical certificate deleted successfully");
        } else {
          console.error("Failed to delete medical certificate:", result.error);
        }
      }

      setMedicalCertificate(null);
      setMedicalCertificateUrl(null);
      setMedicalCertificatePath(null);
    } else if (fileType === "government_id") {
      if (governmentIdPath) {
        const result = await deleteFile(governmentIdPath);
        if (result.success) {
          console.log("Government ID deleted successfully");
        } else {
          console.error("Failed to delete government ID:", result.error);
        }
      }

      setGovernmentId(null);
      setGovernmentIdUrl(null);
      setGovernmentIdPath(null);
    }

    setIsDeleting(false);
    setDeletingFile(null);
  };

  const handleSubmit = () => {
    const formData = {
      medicalLicenseNo: licenseNo,
      issueCountry: countryValue,
      specialty: specialtyValue,
      yearsOfExperience: yearOfExperience,
      medicalCertificate: medicalCertificateUrl?._j,
      governmentId: governmentIdUrl?._j,
    };
    console.log("form data : " ,formData);
    
    mutate(formData, {
      onSuccess: ({ data }) => {
        const user = data?.user;
        console.log("Update successful!", data);
        setSession({ ...session, user: user });
      },
      onError: (error) => {
        console.error("Update failed:", error);
      },
    });

    // navigation.navigate("BottomTabs", { role: "doctor" });
  };

  const busy = isUploading || isDeleting;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      onScrollBeginDrag={() => handleDropdownOpen(null)}
    >
      <Text className="text-base leading-6 text-muted mb-6">
        We check these details against your license before patients can book you. It usually takes a day or two.
      </Text>

      <TextField
        label="Medical license number"
        placeholder="License or registration number"
        value={licenseNo}
        onChangeText={setlicenseNo}
        autoCapitalize="characters"
        className="mb-5"
      />
      <View className="mb-5" style={{ zIndex: 3000 }}>
        <Text className="text-sm font-semibold text-ink mb-2">Issuing country</Text>
        <Dropdown
          data={countries}
          open={countryOpen}
          setOpen={setCountryOpen}
          value={countryValue}
          zIndex={3000}
          setValue={setCountryValue}
          placeholder="Select a country"
          onOpen={() => handleDropdownOpen("country")}
        />
      </View>
      <View className="mb-5" style={{ zIndex: 2000 }}>
        <Text className="text-sm font-semibold text-ink mb-2">Specialty</Text>
        <Dropdown
          data={specialtyRole}
          open={specialtyOpen}
          setOpen={setSpecialtyOpen}
          zIndex={1000}
          value={specialtyValue}
          setValue={setSpecialtyValue}
          placeholder="Select a specialty"
          onOpen={() => handleDropdownOpen("specialty")}
        />
      </View>
      <View className="mb-6" style={{ zIndex: 1000 }}>
        <Text className="text-sm font-semibold text-ink mb-2">Years of experience</Text>
        <Dropdown
          data={experienceYears}
          open={experienceOpen}
          setOpen={setExperienceOpen}
          zIndex={500}
          value={yearOfExperience}
          setValue={setYearOfExperience}
          placeholder="Select a range"
          onOpen={() => handleDropdownOpen("experience")}
        />
      </View>

      <UploadTile
        label="Medical certificate"
        icon="document-text-outline"
        file={medicalCertificate}
        uploading={isUploading && uploadingFile === "medical_certificate"}
        progress={uploadProgress}
        deleting={isDeleting && deletingFile === "medical_certificate"}
        busy={busy}
        onPick={() => pickFile("medical_certificate")}
        onRemove={() => removeFileHandler("medical_certificate")}
      />
      <UploadTile
        label="Government ID"
        icon="id-card-outline"
        file={governmentId}
        uploading={isUploading && uploadingFile === "government_id"}
        progress={uploadProgress}
        deleting={isDeleting && deletingFile === "government_id"}
        busy={busy}
        onPick={() => pickFile("government_id")}
        onRemove={() => removeFileHandler("government_id")}
      />

      <CustomButton title="Submit for review" onPress={handleSubmit} disabled={!isFormValid || busy} />
    </ScrollView>
  );
};

export default VerifyIdentity;
