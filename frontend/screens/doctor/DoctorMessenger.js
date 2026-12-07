import ChatThread from "../../components/Chat/ChatThread";

const minutesAgo = (m) => new Date(Date.now() - m * 60000);

const initialMessages = [
  { id: "1", sender: "other", timestamp: minutesAgo(62), text: "Hello doctor, the headache came back this morning." },
  { id: "2", sender: "me", timestamp: minutesAgo(58), text: "Sorry to hear that. Is it on one side, and does light bother you?" },
  { id: "3", sender: "other", timestamp: minutesAgo(55), text: "Left side, yes. Bright screens make it worse." },
  { id: "4", sender: "me", timestamp: minutesAgo(50), text: "Rest somewhere dim and take the ibuprofen we discussed. Message me if it lasts past tonight." },
];

export default function DoctorMessenger({ navigation, route }) {
  const { name, image } = route.params;
  return (
    <ChatThread
      name={name}
      image={image}
      initialMessages={initialMessages}
      onBack={() => navigation.navigate("BottomTabs", { role: "doctor" })}
      onOpenProfile={() => navigation.navigate("PatientProfile")}
    />
  );
}
