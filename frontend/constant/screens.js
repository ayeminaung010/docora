// screens.js
import AuthScreen from "../screens/auth/Auth";
import ForgotPasswordScreen from "../screens/auth/ForgotPassword";
import LoginScreen from "../screens/auth/Login";
import PatientInfo from "../screens/auth/PatientInfo";
import RoleSelector from "../screens/auth/RoleSelector";
import SignUpScreen from "../screens/auth/SignUp";
import VerifyScreen from "../screens/auth/Verify";
import PasswordReset from "../screens/auth/PasswordReset";
import PasswordOTP from "../screens/auth/PasswordOTP";
import VerifyIdentity from "../screens/auth/VerifyIdentity";
import DoctorChatScreen from "../screens/doctor/Chat";
import HomeScreen from "../screens/doctor/Home";
import PatientProfile from "../screens/doctor/PatientProfile";
import PatientHome from "../screens/patient/PatientHome";
import PatientOwnProfile from "../screens/patient/PatientOwnProfile";
import PatientSchedule from "../screens/patient/PatientSchedule";
import PatientChat from "../screens/patient/PatientChat";
import SearchDoctor from "../screens/patient/SearchDoctor";
import { CustomHeader } from "../components/UI/Header";
import DoctorProfile from "../screens/patient/DoctorProfile";
import DoctorReview from "../screens/patient/DoctorReview";
import HealthConcern from "../screens/patient/HealthConcern";
import DoctorOwnProfile from "../screens/doctor/DoctorOwnProfile";
import TimeSlotSelector from "../screens/patient/TimeSlotSelector";
import RateDoctor from "../screens/patient/RateDoctor";
import ConsultationNotes from "../screens/doctor/ConsultationNotes";
import Notifications from "../screens/patient/Notifications";
import PatientMessenger from "../screens/patient/PatientMessenger";
import DoctorMessenger from "../screens/doctor/DoctorMessenger";
import ViewConsultationNote from "../screens/common/ViewConsultationNote";
import PrivacyPolicy from "../screens/common/PrivacyPolicy";
import ChangePassword from "../screens/common/ChangePassword";

import FilterBySpecialty from "../screens/patient/FilterBySpecialty";

import Schedule from "../screens/doctor/Schedule";


// Tab screen configurations
export const doctorTabs = [
  { name: "Home", component: HomeScreen, icon: "home" },
  { name: "Schedule", component: Schedule, icon: "calendar" },
  { name: "Chat", component: DoctorChatScreen, icon: "chatbox" },
  { name: "Profile", component: DoctorOwnProfile, icon: "person" },
];

export const patientTabs = [
  { name: "Home", component: PatientHome, icon: "home" },
  { name: "Schedule", component: PatientSchedule, icon: "calendar" },
  { name: "Chat", component: PatientChat, icon: "chatbox" },
  { name: "Profile", component: PatientOwnProfile, icon: "person" },
];

// Stack screen configurations
export const stackScreens = [
  {
    name: "PatientProfile",
    component: PatientProfile,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Patient"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "SearchDoctor",
    component: SearchDoctor,
    options: ({ navigation }) => ({
      headerShown: false,
    }),
  },
   {
    name: "FilterBySpecialty",
    component: FilterBySpecialty,
    options: ({ navigation }) => ({
      headerShown: false,
    }),
  },
  {
    name: "DoctorProfile",
    component: DoctorProfile,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Doctor"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "DoctorReview",
    component: DoctorReview,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Reviews"
          navigation={navigation}
        />
      ),
    }),
  },
    {
    name: "PasswordOTP",
    component: PasswordOTP,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Check your email"
          navigation={navigation}
        />
      ),
    }),
  },
    {
    name: "PasswordReset",
    component: PasswordReset,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="New password"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "HealthConcern",
    component: HealthConcern,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Your symptoms"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "TimeSlotSelector",
    component: TimeSlotSelector,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Pick a time"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "RateDoctor",
    component: RateDoctor,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Rate your visit"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "ConsultationNotes",
    component: ConsultationNotes,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Consultation notes"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "Notifications",
    component: Notifications,
    options: ({ navigation }) => ({
      headerShown: false,
      header: () => (
        <CustomHeader
          title="Notifications"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "PatientMessenger",
    component: PatientMessenger,
    options: ({ navigation }) => ({
      headerShown: false,
    }),
  },
   {
    name: "DoctorMessenger",
    component: DoctorMessenger,
    options: ({ navigation }) => ({
      headerShown: false,
    }),
  },
  {
    name: "ViewConsultationNote",
    component: ViewConsultationNote,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Consultation note"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "PrivacyPolicy",
    component: PrivacyPolicy,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Privacy policy"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "ChangePassword",
    component: ChangePassword,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Change password"
          navigation={navigation}
        />
      ),
    }),
  },
];

export const authScreens =[
  {
    name: "Auth",
    component: AuthScreen,
    options: { headerShown: false },
  },
  {
    name: "SignUp",
    component: SignUpScreen,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Create account"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "Login",
    component: LoginScreen,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Log in"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "Verify",
    component: VerifyScreen,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Verify your email"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "RoleSelector",
    component: RoleSelector,
    options: { headerShown: false },
  },
  {
    name: "PatientInfo",
    component: PatientInfo,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="About you"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "ForgotPassword",
    component: ForgotPasswordScreen,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Reset password"
          navigation={navigation}
        />
      ),
    }),
  },
  {
    name: "VerifyIdentity",
    component: VerifyIdentity,
    options: ({ navigation }) => ({
      header: () => (
        <CustomHeader
          title="Verify your license"
          navigation={navigation}
        />
      ),
    }),
  },
]