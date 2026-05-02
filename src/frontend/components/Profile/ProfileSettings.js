import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { signOut } from "firebase/auth";
import { auth } from "../../../firebase_config/firebase";
import { userService } from "../../../api/User/userService";
import {
  cancelDailyReminder,
  disableStoredDeviceToken,
  getDeviceTimezone,
  registerDeviceForPushAsync,
  scheduleDailyReminder,
} from "../../../api/Notifications/notificationService";
import EditProfileModal from "./EditProfileModal";
import styles from "./Styles/ProfileSettingsStyles";

const DEFAULT_CATEGORIES = {
  social: true,
  tasks: true,
  summary: true,
};

const TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => {
  const hour = Math.floor(index / 2);
  const minute = index % 2 === 0 ? 0 : 30;
  const hourLabel = String(hour).padStart(2, "0");
  const minuteLabel = String(minute).padStart(2, "0");
  return `${hourLabel}:${minuteLabel}`;
});

const buildSettingsState = (profile) => ({
  notificationsEnabled: profile?.settings?.notificationsEnabled ?? false,
  notificationCategories: {
    ...DEFAULT_CATEGORIES,
    ...(profile?.settings?.notificationCategories || {})
  },
  dailyReminder: profile?.settings?.dailyReminder ?? false,
  reminderTime: profile?.settings?.reminderTime || "09:00",
});

const ProfileSettings = ({ profile, onProfileUpdated }) => {
  const [settings, setSettings] = useState(() => buildSettingsState(profile));
  const [editModalVisible, setEditModalVisible] = useState(false);
  const notificationsDisabled = !settings.notificationsEnabled;

  useEffect(() => {
    setSettings(buildSettingsState(profile));
  }, [profile]);

  const persistSettings = async (nextSettings) => {
    if (!profile?.uid) {
      return;
    }

    try {
      await userService.updateUserSettings(profile.uid, nextSettings);
      if (typeof onProfileUpdated === "function") {
        onProfileUpdated();
      }
    } catch (error) {
      console.error("Failed updating settings", error);
      Alert.alert("Settings error", "We could not save your changes. Please try again.");
    }
  };

  const handleNotificationsToggle = async (enabled) => {
    if (!profile?.uid) {
      return;
    }

    try {
      if (enabled) {
        const result = await registerDeviceForPushAsync(profile.uid);
        if (result.status === "unavailable") {
          Alert.alert(
            "Physical device required",
            "Push notifications require a real device."
          );
          return;
        }
        if (result.status !== "granted") {
          Alert.alert(
            "Notifications disabled",
            "Please enable notification permissions in your device settings."
          );
          return;
        }
      } else {
        await disableStoredDeviceToken(profile.uid);
        await cancelDailyReminder();
      }

      const nextSettings = {
        ...settings,
        notificationsEnabled: enabled,
      };

      setSettings(nextSettings);
      await persistSettings(nextSettings);

      if (enabled && nextSettings.dailyReminder) {
        await scheduleDailyReminder(nextSettings.reminderTime);
      }

      const timezone = getDeviceTimezone();
      if (timezone) {
        await userService.updateUserTimezone(profile.uid, timezone);
      }
    } catch (error) {
      console.error("Failed updating notification toggle", error);
      Alert.alert("Notifications error", "Please try again in a moment.");
    }
  };

  const handleCategoryToggle = async (key, enabled) => {
    try {
      const nextCategories = {
        ...settings.notificationCategories,
        [key]: enabled,
      };

      const nextSettings = {
        ...settings,
        notificationCategories: nextCategories,
      };

      setSettings(nextSettings);
      await persistSettings(nextSettings);
    } catch (error) {
      console.error("Failed updating category settings", error);
      Alert.alert("Settings error", "Please try again.");
    }
  };

  const handleDailyReminderToggle = async (enabled) => {
    try {
      const nextSettings = {
        ...settings,
        dailyReminder: enabled,
      };

      setSettings(nextSettings);
      await persistSettings(nextSettings);

      if (settings.notificationsEnabled) {
        if (enabled) {
          await scheduleDailyReminder(nextSettings.reminderTime);
        } else {
          await cancelDailyReminder();
        }
      }
    } catch (error) {
      console.error("Failed updating reminder toggle", error);
      Alert.alert("Settings error", "Please try again.");
    }
  };

  const handleReminderTimeChange = async (value) => {
    try {
      const nextSettings = {
        ...settings,
        reminderTime: value,
      };

      setSettings(nextSettings);
      await persistSettings(nextSettings);

      if (settings.notificationsEnabled && settings.dailyReminder) {
        await scheduleDailyReminder(value);
      }
    } catch (error) {
      console.error("Failed updating reminder time", error);
      Alert.alert("Settings error", "Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // aici faci navigate spre ecranul de login
    } catch (e) {
      console.log("Logout error", e);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Settings</Text>
      
      <View style={styles.row}>
        <Text style={styles.rowText}>Notifications</Text>
        <Switch
          value={settings.notificationsEnabled}
          onValueChange={handleNotificationsToggle}
          trackColor={{ false: "#ddd", true: "#c6e2d3" }}
          thumbColor={settings.notificationsEnabled ? "#1f5c3b" : "#f4f3f4"}
        />
      </View>

      <Text style={styles.subSectionTitle}>Notification categories</Text>

      <View style={[styles.row, notificationsDisabled && styles.rowDisabled]}>
        <Text style={styles.rowText}>Social updates</Text>
        <Switch
          disabled={notificationsDisabled}
          value={settings.notificationCategories.social}
          onValueChange={(value) => handleCategoryToggle("social", value)}
          trackColor={{ false: "#ddd", true: "#c6e2d3" }}
          thumbColor={settings.notificationCategories.social ? "#1f5c3b" : "#f4f3f4"}
        />
      </View>

      <View style={[styles.row, notificationsDisabled && styles.rowDisabled]}>
        <Text style={styles.rowText}>Task updates</Text>
        <Switch
          disabled={notificationsDisabled}
          value={settings.notificationCategories.tasks}
          onValueChange={(value) => handleCategoryToggle("tasks", value)}
          trackColor={{ false: "#ddd", true: "#c6e2d3" }}
          thumbColor={settings.notificationCategories.tasks ? "#1f5c3b" : "#f4f3f4"}
        />
      </View>

      <View style={[styles.row, notificationsDisabled && styles.rowDisabled]}>
        <Text style={styles.rowText}>Weekly summary</Text>
        <Switch
          disabled={notificationsDisabled}
          value={settings.notificationCategories.summary}
          onValueChange={(value) => handleCategoryToggle("summary", value)}
          trackColor={{ false: "#ddd", true: "#c6e2d3" }}
          thumbColor={settings.notificationCategories.summary ? "#1f5c3b" : "#f4f3f4"}
        />
      </View>

      <Text style={styles.subSectionTitle}>Daily reminder</Text>

      <View style={[styles.row, notificationsDisabled && styles.rowDisabled]}>
        <Text style={styles.rowText}>Reminder enabled</Text>
        <Switch
          disabled={notificationsDisabled}
          value={settings.dailyReminder}
          onValueChange={handleDailyReminderToggle}
          trackColor={{ false: "#ddd", true: "#c6e2d3" }}
          thumbColor={settings.dailyReminder ? "#1f5c3b" : "#f4f3f4"}
        />
      </View>

      <View style={[styles.pickerRow, notificationsDisabled && styles.rowDisabled]}>
        <Text style={styles.rowText}>Reminder time</Text>
        <View style={styles.pickerContainer}>
          <Picker
            enabled={!notificationsDisabled && settings.dailyReminder}
            selectedValue={settings.reminderTime}
            onValueChange={handleReminderTimeChange}
            style={styles.picker}
            dropdownIconColor="#1f5c3b"
          >
            {TIME_OPTIONS.map((option) => (
              <Picker.Item key={option} label={option} value={option} />
            ))}
          </Picker>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.button}
        onPress={() => setEditModalVisible(true)}
      >
        <Text style={styles.buttonText}>Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.logout]}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <EditProfileModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        profile={profile}
        onProfileUpdated={onProfileUpdated}
      />
    </View>
  );
};

export default ProfileSettings;