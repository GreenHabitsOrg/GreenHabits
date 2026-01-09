import React, { useState, useEffect } from "react"; // 1. Importam useState si useEffect
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator } from 'react-native';
import Splash from './src/frontend/page_assets/Common/Splash';
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./src/firebase_config/firebase";


import Home from "./src/frontend/page/Home"; 
import Redeem from "./src/frontend/page/Redeem";
import Auth from "./src/frontend/page/Auth";
import Profile from "./src/frontend/page/Profile";
import Friends from "./src/frontend/page/Friends";
import Stats from "./src/frontend/page/Stats";

const Stack = createNativeStackNavigator();



export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false); 
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setCheckingAuth(false);
    });
    return unsubscribe;
  }, []);

  // While auth state is being determined show a visual splash
  // to avoid rendering an empty Navigator which causes the error.
  if (checkingAuth) {
    return <Splash />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          // Daca utilizatorul E LOGAT -> Arata Home
          <>
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="Stats" component={Stats} />
            <Stack.Screen name="Friends" component={Friends} />
            <Stack.Screen name="Redeem" component={Redeem} />
            <Stack.Screen name="Profile" component={Profile} />
          </>
        ) : (
          // Daca utilizatorul NU E LOGAT -> Arata Auth
          <Stack.Screen name="Auth">
            {/* AICI ESTE MODIFICAREA: Trimitem functia setIsAuthenticated ca un prop */}
            {(props) => <Auth {...props} setIsAuthenticated={setIsAuthenticated} />}
          </Stack.Screen>
        )}

      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}