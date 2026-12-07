import { NavigationContainer } from "@react-navigation/native";
import { useEffect } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AuthProvider from "./components/Providers/AuthProvider";
import "./global.css";
import { I18nProvider } from "./i18n";
import { navigationRef } from "./navigation/NavigationService";
import RootNavigator from "./navigation/RootNavigator";

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false, // Reanimated runs in strict mode by default
});

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [loaded, error] = useFonts({
    "Alata-Regular": require("./assets/fonts/alata/Alata-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  const queryClient = new QueryClient();

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <I18nProvider>
        <NavigationContainer ref={navigationRef}>
          <AuthProvider>
            <QueryClientProvider client={queryClient}>
              <RootNavigator />
            </QueryClientProvider>
          </AuthProvider>
        </NavigationContainer>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
