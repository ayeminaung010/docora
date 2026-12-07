import ConversationList from "../../components/Chat/ConversationList";

const conversations = [
  { id: 1, name: "Sarah James", message: "Missed call", time: "8:04 PM", isMissedCall: true, isSeen: false, profileImage: require("../../assets/profile/patient_f.png") },
  { id: 2, name: "Lucas Bennett", message: "The headache came back this morning.", time: "10:12 AM", isMissedCall: false, isSeen: false, profileImage: require("../../assets/profile/patient_m.png") },
  { id: 3, name: "Emma Hayes", message: "Thank you, I'll book a follow-up.", time: "Jul 18", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/patient_f.png") },
  { id: 4, name: "Mia Collins", message: "Okay, have a great day!", time: "Jul 13", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/patient_f.png") },
  { id: 5, name: "Liam Carter", message: "You: Take it with food, twice a day.", time: "Jul 9", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/patient_m.png") },
  { id: 6, name: "James Preston", message: "Sent the blood test results.", time: "Jul 2", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/patient_m.png") },
  { id: 7, name: "Chloe Anderson", message: "Is it fine to exercise this week?", time: "Jun 28", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/patient_f.png") },
];

export default function DoctorChatScreen({ navigation }) {
  return (
    <ConversationList
      conversations={conversations}
      onOpen={(c) => navigation.navigate("DoctorMessenger", { name: c.name, image: c.profileImage })}
    />
  );
}
