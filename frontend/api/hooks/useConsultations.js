import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { t } from "../../i18n";
import { convertApiTimeToDisplayTime } from "../../utils/helper";
import axiosInstance from "../axiosInstance";
import { API_ENDPOINTS } from "../endpoints";

const endpointsFor = (role) => (role === "DOCTOR" ? API_ENDPOINTS.doctors : API_ENDPOINTS.patients);
const channels = { Audio: "Call", "Audio call": "Call", "Video call": "Video" };

// A consultation from the API as the props AppointmentSlip draws. The time keeps the API's
// wall-clock reading (no timezone shift), the same as the slot picker shows when booking.
export const toAppointment = (c, mode) => {
  const person = c.doctorDetails || c.patientDetails || {};
  return {
    ...c,
    id: c._id,
    person,
    photo: person.profileUrl ? { uri: person.profileUrl } : undefined,
    date: String(c.startTime).slice(0, 10),
    time: convertApiTimeToDisplayTime(String(c.startTime)),
    channelType: channels[c.consultationType] || c.consultationType,
    mode,
    status:
      c.status === "CANCELLED"
        ? "cancelled"
        : c.status === "COMPLETED"
        ? "completed"
        : mode === "past"
        ? "missed"
        : "waiting",
  };
};

export const useConsultations = (role, mode) =>
  useQuery({
    queryKey: ["consultations", role, mode],
    queryFn: async () => {
      const api = endpointsFor(role);
      const { data } = await axiosInstance.get(mode === "past" ? api.getPastConsultations : api.getUpcomingConsultations);
      return (data?.data || []).map((c) => toAppointment(c, mode));
    },
    enabled: !!role,
  });

const useInvalidate = () => {
  const queryClient = useQueryClient();
  return (...keys) => keys.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
};

export const useCreateConsultation = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ doctorId, ...body }) =>
      (await axiosInstance.post(API_ENDPOINTS.patients.createConsultation(doctorId), body)).data,
    onSuccess: () => invalidate("consultations", "schedule"),
  });
};

// Returns ask(id): confirms, then cancels and refreshes the lists.
export const useCancelConsultation = (role) => {
  const invalidate = useInvalidate();
  const { mutate } = useMutation({
    mutationFn: async (id) => (await axiosInstance.post(endpointsFor(role).cancelConsultation(id))).data,
    onSuccess: () => invalidate("consultations", "schedule"),
    onError: (e) => Alert.alert(t("Couldn't cancel the appointment"), e?.response?.data?.message || t("Try again.")),
  });
  return (id) =>
    Alert.alert(t("Cancel this appointment?"), undefined, [
      { text: t("Keep it"), style: "cancel" },
      { text: t("Cancel appointment"), style: "destructive", onPress: () => mutate(id) },
    ]);
};

export const useConsultationNote = (role, id) =>
  useQuery({
    queryKey: ["consultationNote", id],
    queryFn: async () => {
      const api = endpointsFor(role);
      const url = role === "DOCTOR" ? api.viewConsultationNotes(id) : api.viewConsultationNote(id);
      return (await axiosInstance.get(url)).data?.data;
    },
    enabled: !!role && !!id,
  });

export const useAddConsultationNote = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, ...note }) =>
      (await axiosInstance.post(API_ENDPOINTS.doctors.addConsultationNote(id), note)).data,
    onSuccess: () => invalidate("consultations", "consultationNote"),
  });
};

export const useDoctorReviews = (doctorId) =>
  useQuery({
    queryKey: ["reviews", doctorId],
    queryFn: async () => (await axiosInstance.get(API_ENDPOINTS.patients.doctorReview(doctorId))).data?.data,
    enabled: !!doctorId,
  });

export const useGiveReview = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (review) => (await axiosInstance.post(API_ENDPOINTS.patients.giveReview, review)).data,
    onSuccess: () => invalidate("reviews", "doctor"),
  });
};
