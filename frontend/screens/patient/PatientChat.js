import ConversationList from "../../components/Chat/ConversationList";

const conversations = [
  { id: 1, name: "Dr. Taylor Klem", message: "Missed call", time: "8:04 PM", isMissedCall: true, isSeen: false, profileImage: require("../../assets/profile/profile_f.png") },
  { id: 2, name: "Dr. John Smith", message: "Your ECG looks normal. Keep the beta blocker at 50 mg.", time: "10:12 AM", isMissedCall: false, isSeen: false, profileImage: require("../../assets/profile/profile_m.png") },
  { id: 3, name: "Dr. Susan Ash", message: "You: Thank you, her fever is down today.", time: "Jul 18", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/profile_f.png") },
  { id: 4, name: "Dr. Robin Nolan", message: "See you at the same time next week.", time: "Jul 13", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/profile_m.png") },
  { id: 5, name: "Dr. Megan Trainer", message: "Cut back on sugary drinks before the next check-up.", time: "Jul 9", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/profile_f.png") },
  { id: 6, name: "Dr. Omar Haddad", message: "Apply the cream twice a day for two weeks.", time: "Jun 27", isMissedCall: false, isSeen: true, profileImage: require("../../assets/profile/profile_m.png") },
];

export default function PatientChat({ navigation }) {
  return (
    <ConversationList
      conversations={conversations}
      onOpen={(c) => navigation.navigate("PatientMessenger", { name: c.name, image: c.profileImage })}
    />
  );
}
