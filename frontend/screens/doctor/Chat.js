import { useConversations } from "../../api/hooks/useChat";
import ConversationList from "../../components/Chat/ConversationList";

export default function DoctorChatScreen({ navigation }) {
  const { data: conversations = [] } = useConversations();
  return (
    <ConversationList
      conversations={conversations}
      onOpen={(c) => navigation.navigate("DoctorMessenger", { userId: c.userId, name: c.name, image: c.profileImage })}
    />
  );
}
