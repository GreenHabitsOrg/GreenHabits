import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase_config/firebase';

const DEVICE_TOKEN_STORAGE_KEY = 'device_push_token_v1';
const DAILY_REMINDER_ID_KEY = 'daily_reminder_id_v1';
const DEFAULT_CHANNEL_ID = 'default';

export function getDeviceTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch (error) {
    return null;
  }
}

export async function ensureAndroidNotificationChannel() {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
    name: 'Default',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#1f5c3b',
  });
}

export async function requestNotificationPermissionAsync() {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.status === 'granted') {
    return settings;
  }

  return Notifications.requestPermissionsAsync();
}

async function upsertDeviceToken(userId, token) {
  const tokenRef = doc(db, 'users', userId, 'deviceTokens', token);
  await setDoc(
    tokenRef,
    {
      token,
      platform: Platform.OS,
      disabled: false,
      lastSeenAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function registerDeviceForPushAsync(userId) {
  if (!Device.isDevice) {
    return { status: 'unavailable', reason: 'device_required' };
  }

  await ensureAndroidNotificationChannel();
  const permission = await requestNotificationPermissionAsync();
  if (permission.status !== 'granted') {
    return { status: 'denied' };
  }

  const tokenResponse = await Notifications.getDevicePushTokenAsync();
  const token = tokenResponse?.data;

  if (!token) {
    return { status: 'error', reason: 'missing_token' };
  }

  await upsertDeviceToken(userId, token);
  await AsyncStorage.setItem(DEVICE_TOKEN_STORAGE_KEY, token);

  return { status: 'granted', token };
}

export async function disableStoredDeviceToken(userId) {
  const token = await AsyncStorage.getItem(DEVICE_TOKEN_STORAGE_KEY);
  if (!token) {
    return;
  }

  const tokenRef = doc(db, 'users', userId, 'deviceTokens', token);
  await setDoc(tokenRef, {
    disabled: true,
    lastSeenAt: serverTimestamp(),
  }, { merge: true });
}

export async function clearStoredDeviceToken() {
  await AsyncStorage.removeItem(DEVICE_TOKEN_STORAGE_KEY);
}

function parseReminderTime(reminderTime) {
  if (!reminderTime || typeof reminderTime !== 'string') {
    return null;
  }

  const [hourStr, minuteStr] = reminderTime.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  if (!Number.isInteger(hour) || !Number.isInteger(minute)) {
    return null;
  }

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }

  return { hour, minute };
}

export async function cancelDailyReminder() {
  const existingId = await AsyncStorage.getItem(DAILY_REMINDER_ID_KEY);
  if (!existingId) {
    return;
  }

  await Notifications.cancelScheduledNotificationAsync(existingId);
  await AsyncStorage.removeItem(DAILY_REMINDER_ID_KEY);
}

export async function scheduleDailyReminder(reminderTime) {
  const parsedTime = parseReminderTime(reminderTime);
  if (!parsedTime) {
    return { status: 'invalid_time' };
  }

  const permission = await requestNotificationPermissionAsync();
  if (permission.status !== 'granted') {
    return { status: 'denied' };
  }

  await ensureAndroidNotificationChannel();
  await cancelDailyReminder();

  const reminderId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily eco reminder',
      body: 'Take a moment to complete your green tasks for today.',
      data: { type: 'daily_reminder' },
      channelId: DEFAULT_CHANNEL_ID,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: parsedTime.hour,
      minute: parsedTime.minute,
    },
  });

  await AsyncStorage.setItem(DAILY_REMINDER_ID_KEY, reminderId);
  return { status: 'scheduled', id: reminderId };
}
