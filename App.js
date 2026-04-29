import React, { useState, useEffect } from "react"; // 1. Importam useState si useEffect
import { StatusBar } from "expo-status-bar";
import Splash from './src/frontend/components/Common/Splash';
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuthContext } from './src/context/AuthContext';

import MainScreen from "./src/frontend/page/MainScreen";
import Auth from "./src/frontend/page/Auth";
import Redeem from "./src/frontend/page/Redeem";
import './src/api/Tasks/motionTrackingService';

const Stack = createNativeStackNavigator();

function RootNavigator(){
  const {user,loading } = useAuthContext();

   if (loading) {
    return <Splash />;
  }

  return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // --- ZONA PROTEJATĂ (Utilizator Logat) ---
          <>
            {/* Single main screen with swipeable navigation */}
            <Stack.Screen
              name="Main"
              component={MainScreen}
              options={{ animation: 'none' }}
            />
            {/* Redeem is a separate screen accessed from Tasks */}
            <Stack.Screen
              name="Redeem"
              component={Redeem}
              options={{ animation: 'none' }}
            />
          </>
        ) : (
          // --- ZONA PUBLICĂ (Login/Register) ---
          <Stack.Screen name="Auth" component={Auth} />
        )}
      </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <RootNavigator />
          <StatusBar style="auto" />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}