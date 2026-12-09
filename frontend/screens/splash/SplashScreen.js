import { Image, View } from "react-native";

export default function SplashScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Image
        source={require("../../assets/logo/docora.png")}
        accessibilityLabel="Docora"
        style={{ width: 200, height: 200 }}
      />
    </View>
  );
}
