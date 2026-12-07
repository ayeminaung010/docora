import ChatThread from "../../components/Chat/ChatThread";

const minutesAgo = (m) => new Date(Date.now() - m * 60000);

const initialMessages = [
  { id: "1", sender: "other", timestamp: minutesAgo(62), text: "Hi, I've read your notes from this morning. How is the cough today?" },
  { id: "2", sender: "me", timestamp: minutesAgo(58), text: "A bit better. It's mostly at night now, and no fever since yesterday." },
  { id: "3", sender: "other", timestamp: minutesAgo(55), text: "Good. Keep taking the syrup before bed and drink plenty of water." },
  { id: "4", sender: "other", timestamp: minutesAgo(54), text: "If it's still there after five days, book a follow-up and we'll take a closer look." },
  { id: "5", sender: "me", timestamp: minutesAgo(50), text: "Will do, thank you." },
];

export default function PatientMessenger({ navigation, route }) {
  const { name, image } = route.params;
  return (
    <ChatThread
      name={name}
      image={image}
      initialMessages={initialMessages}
      onBack={() => navigation.navigate("BottomTabs", { role: "patient" })}
    />
  );
}
