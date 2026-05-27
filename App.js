import React, { useEffect, useRef } from "react"; // 1. Importam useEffect si useRef
import { StatusBar } from "expo-status-bar";
import Splash from './src/frontend/components/Common/Splash';
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuthContext } from './src/context/AuthContext';
import { StatsProvider } from './src/context/StatsContext';
import * as Notifications from "expo-notifications";

import MainScreen from "./src/frontend/page/MainScreen";
import Auth from "./src/frontend/page/Auth";
import Redeem from "./src/frontend/page/Redeem";
import './src/api/Tasks/motionTrackingService';
import {
  ensureAndroidNotificationChannel,
  getDeviceTimezone,
  registerDeviceForPushAsync,
  scheduleDailyReminder,
} from "./src/api/Notifications/notificationService";
import { userService } from "./src/api/User/userService";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const Stack = createNativeStackNavigator();

const PAGE_INDEX = {
  home: 0,
  friends: 1,
  tasks: 2,
  stats: 3,
  profile: 4,
};

const resolveTargetPage = (data) => {
  const type = data?.type;

  if (type === 'friend_request_received' || type === 'friend_request_accepted') {
    return PAGE_INDEX.friends;
  }

  if (type === 'validation_failed' || type === 'task_completed' || type === 'task_reset') {
    return PAGE_INDEX.tasks;
  }

  if (type === 'weekly_co2_summary') {
    return PAGE_INDEX.stats;
  }

  if (type === 'daily_reminder') {
    return PAGE_INDEX.tasks;
  }

  return null;
};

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

function NotificationBootstrap({ navigationRef }) {
  const { user } = useAuthContext();

  useEffect(() => {
    let isMounted = true;

    const syncNotifications = async () => {
      if (!user?.uid) {
        return;
      }

      await ensureAndroidNotificationChannel();

      const profile = await userService.getUserProfile(user.uid);
      if (!isMounted || !profile?.settings?.notificationsEnabled) {
        return;
      }

      await registerDeviceForPushAsync(user.uid);

      if (profile.settings.dailyReminder) {
        await scheduleDailyReminder(profile.settings.reminderTime);
      }

      const timezone = getDeviceTimezone();
      if (timezone && timezone !== profile.timezone) {
        await userService.updateUserTimezone(user.uid, timezone);
      }
    };

    syncNotifications().catch((error) => {
      console.error('Notification bootstrap failed', error);
    });

    return () => {
      isMounted = false;
    };
  }, [user?.uid]);

  useEffect(() => {
    const handleResponse = (response) => {
      const data = response?.notification?.request?.content?.data || {};
      const targetPage = resolveTargetPage(data);
      if (targetPage === null) {
        return;
      }

      navigationRef.current?.navigate('Main', { targetPage });
    };

    const responseListener = Notifications.addNotificationResponseReceivedListener(handleResponse);

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        handleResponse(response);
      }
    });

    return () => {
      responseListener.remove();
    };
  }, [navigationRef]);

  return null;
}

export default function App() {
  const navigationRef = useRef(null);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatsProvider>
          <NavigationContainer ref={navigationRef}>
            <RootNavigator />
            <NotificationBootstrap navigationRef={navigationRef} />
            <StatusBar style="auto" />
          </NavigationContainer>
        </StatsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}