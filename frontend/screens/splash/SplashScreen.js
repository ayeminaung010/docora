import { Image, View } from "react-native";

export default function SplashScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Image
        source={require("../../assets/logo/docora_hospital.png")}
        accessibilityLabel="Docora"
        style={{ width: 180, height: 180 }}
      />
    </View>
  );
}
