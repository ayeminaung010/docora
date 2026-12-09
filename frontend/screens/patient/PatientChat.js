import { useConversations } from "../../api/hooks/useChat";
import ConversationList from "../../components/Chat/ConversationList";

export default function PatientChat({ navigation }) {
  const { data: conversations = [] } = useConversations();
  return (
    <ConversationList
      conversations={conversations}
      onOpen={(c) => navigation.navigate("PatientMessenger", { userId: c.userId, name: c.name, image: c.profileImage })}
    />
  );
}
