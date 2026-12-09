import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { formatDate, t } from "../../i18n";
import axiosInstance from "../axiosInstance";
import { API_ENDPOINTS } from "../endpoints";

// shortcut: polls instead of pushing over socket.io (already installed both sides); switch if delay or load matters.
const THREAD_POLL_MS = 4000;
const INBOX_POLL_MS = 15000;

const photoFor = (c) => {
  if (c.profileUrl) return { uri: c.profileUrl };
  if (c.role === "DOCTOR") return c.gender === "Female" ? require("../../assets/profile/profile_f.png") : require("../../assets/profile/profile_m.png");
  return c.gender === "Male" ? require("../../assets/profile/patient_m.png") : require("../../assets/profile/patient_f.png");
};

const timeLabel = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : formatDate(d);
};

// A conversation from the API as ConversationList draws it.
const toConversation = (c) => ({
  id: String(c.userId),
  userId: String(c.userId),
  name: c.role === "DOCTOR" ? t("Dr. {name}", { name: c.name }) : c.name,
  message: c.lastMessage == null ? t("No messages yet") : c.lastFromMe ? t("You: {text}", { text: c.lastMessage }) : c.lastMessage,
  time: timeLabel(c.lastAt),
  isMissedCall: false,
  isSeen: !c.unread,
  unread: c.unread,
  profileImage: photoFor(c),
});

export const useConversations = () =>
  useQuery({
    queryKey: ["chats"],
    queryFn: async () => ((await axiosInstance.get(API_ENDPOINTS.chats.list)).data?.data || []).map(toConversation),
    refetchInterval: INBOX_POLL_MS,
  });

// Messages with "me"/"other" from the viewer's side, as ChatThread draws them.
export const useMessages = (userId, myId) =>
  useQuery({
    queryKey: ["chat", userId],
    queryFn: async () => (await axiosInstance.get(API_ENDPOINTS.chats.thread(userId))).data?.data || [],
    select: (messages) =>
      messages.map((m) => ({
        id: String(m._id),
        text: m.text,
        sender: String(m.from) === String(myId) ? "me" : "other",
        timestamp: new Date(m.createdAt),
      })),
    enabled: !!userId,
    refetchInterval: THREAD_POLL_MS,
  });

export const useSendMessage = (userId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (text) => (await axiosInstance.post(API_ENDPOINTS.chats.thread(userId), { text })).data?.data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat", userId] });
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
    onError: (e) => Alert.alert(t("Couldn't send the message"), e?.response?.data?.message || t("Try again.")),
  });
};
