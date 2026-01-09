import React, { useState, useEffect } from "react"; // 1. Importam useState si useEffect
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator } from 'react-native';
import Splash from './src/frontend/page_assets/Common/Splash';
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./src/firebase_config/firebase";
import { AuthProvider, useAuthContext } from './src/context/AuthContext';


import Home from "./src/frontend/page/Home"; 
import Redeem from "./src/frontend/page/Redeem";
import Auth from "./src/frontend/page/Auth";
import Profile from "./src/frontend/page/Profile";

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
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="Redeem" component={Redeem} />
            <Stack.Screen name="Profile" component={Profile} />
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
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
        <StatusBar style="auto" />
      </NavigationContainer>
    </AuthProvider>
  );
}