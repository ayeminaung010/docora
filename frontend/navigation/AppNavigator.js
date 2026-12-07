import Ionicons from "@expo/vector-icons/Ionicons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../components/Providers/AuthProvider";
import {
  authScreens,
  doctorTabs,
  patientTabs,
  stackScreens,
} from "../constant/screens";
import { userRoles } from "../constant/data/role";
import { colors } from "../constant/theme";
import { useI18n } from "../i18n";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Paper behind every stack screen, so transitions never flash white.
const stackOptions = { contentStyle: { backgroundColor: colors.paper } };

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function BottomTabs({ route }) {
  // Get userType from the route params
  const { session } = useAuth();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  // console.log("user bottom tabs: ", user);

  if (!session) {
    return null;
  }
  const {role} = session?.user || route?.params;

  // Select the correct set of tabs based on the user type
  const tabsToRender = role === "DOCTOR" ? doctorTabs : patientTabs;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color }) => {
          // Find the current tab's configuration to get the icon name
          const tabConfig = tabsToRender.find((tab) => tab.name === route.name);
          const iconName = focused
            ? tabConfig.icon
            : `${tabConfig.icon}-outline`;

          return <Ionicons name={iconName} size={22} color={color} />;
        },
        tabBarLabel: t(route.name),
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.rule,
          height: 56 + insets.bottom, // a little taller than the default 49 so Burmese labels are not clipped
          elevation: 0,
        },
        // lineHeight leaves room for Burmese and Thai marks above and below the line
        tabBarLabelStyle: { fontSize: 11, lineHeight: 15, fontWeight: "600" },
        sceneStyle: { backgroundColor: colors.paper },
        headerShown: false, // Apply headerShown to all screens in the navigator
        // tabBarShowLabel: false,
      })}
    >
      {/* Map over the selected array to create the screens */}
      {tabsToRender.map((tab) => (
        <Tab.Screen key={tab.name} name={tab.name} component={tab.component} />
      ))}
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="BottomTabs" screenOptions={stackOptions}>
      {/* Add BottomTabs screen with special handling */}
      <Stack.Screen
        name="BottomTabs"
        component={BottomTabs}
        options={{ headerShown: false }}
      />

      {/* Loop through all stack screens */}
      {stackScreens.map((screen) => (
        <Stack.Screen
          key={screen.name}
          name={screen.name}
          component={screen.component}
          options={screen.options}
        />
      ))}
    </Stack.Navigator>
  );
}

export function AuthNavigator({user}) {
  let initialRouteName = "Auth";
  
  if (user) {
    if (!user?.verifyEmail) {
      initialRouteName = "Verify";
    } else if (user?.role === userRoles.UNDEFINED) {
      initialRouteName = "RoleSelector";
    }
  }

  const navigatorKey = user ? `auth-${user._id || 'user'}-${user.verifyEmail}-${user.role}` : 'auth-no-user';
  return (
    <Stack.Navigator initialRouteName={initialRouteName} screenOptions={stackOptions}>
      {authScreens.map((screen) => (
        <Stack.Screen
          key={navigatorKey}
          name={screen.name}
          component={screen.component}
          options={screen.options}
        />
      ))}
    </Stack.Navigator>
  );
}
