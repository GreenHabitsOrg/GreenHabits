import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
} from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../../../firebase_config/firebase";
import EditProfileModal from "./EditProfileModal";
import styles from "./Styles/ProfileSettingsStyles";

const ProfileSettings = ({ profile, onProfileUpdated }) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    profile?.settings?.notificationsEnabled || false
  );
  const [editModalVisible, setEditModalVisible] = useState(false);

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
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
          trackColor={{ false: "#ddd", true: "#c6e2d3" }}
          thumbColor={notificationsEnabled ? "#1f5c3b" : "#f4f3f4"}
        />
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