import { StatusBar } from "expo-status-bar";
import { Text, View, TouchableOpacity } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import Redeem from "./src/frontend/page/Redeem";
import Auth from "./src/frontend/page/Auth";
import Profile from "./src/frontend/page/Profile";

const Stack = createNativeStackNavigator();

function HomeScreen({ navigation }) {
  return (
    <SafeAreaView className="flex-1 bg-green-600" edges={['top', 'bottom']}>
      <View className="flex-1 items-center justify-center px-5">
        <Text className="text-white text-4xl font-bold mb-4 text-center">
          Salut, CTRL+ALT+SUSTAIN! 👋
        </Text>

        <Text className="text-gray-200 text-lg text-center mb-8">
          Dacă vezi acest ecran verde, înseamnă că totul funcționează perfect!
        </Text>

        {/* LOGIN / SIGN UP BUTTON */}
        <TouchableOpacity
          className="bg-white py-3 px-8 rounded-full shadow-lg mb-4"
          onPress={() => navigation.navigate("Auth")}
        >
          <Text className="text-darkgreen font-bold text-lg">
            Log in / Sign up
          </Text>
        </TouchableOpacity>

        {/* REDEEM BUTTON */}
        <TouchableOpacity
          className="bg-white py-3 px-6 rounded-full shadow-lg"
          onPress={() => navigation.navigate("Redeem")}
        >
          <Text className="text-darkgreen font-bold text-lg">
            Start GreenHabits
          </Text>
        </TouchableOpacity>
      </View>
      <StatusBar style="light" />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Auth" component={Auth} />
        <Stack.Screen name="Redeem" component={Redeem} />
        <Stack.Screen name="Profile" component={Profile} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
