import { useMessages, useSendMessage } from "../../api/hooks/useChat";
import ChatThread from "../../components/Chat/ChatThread";
import { useAuth } from "../../components/Providers/AuthProvider";

export default function DoctorMessenger({ navigation, route }) {
  const { userId, name, image } = route.params;
  const { user } = useAuth();
  const { data: messages } = useMessages(userId, user?._id);
  const send = useSendMessage(userId);
  return (
    <ChatThread
      name={name}
      image={image}
      messages={messages}
      onSend={send.mutate}
      sending={send.isPending}
      onBack={() => navigation.navigate("BottomTabs", { role: "doctor" })}
      onOpenProfile={() => navigation.navigate("PatientProfile", { patientId: userId })}
    />
  );
}
