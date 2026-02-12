import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../../../firebase_config/firebase";
import EditProfileModal from "./EditProfileModal";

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

const styles = StyleSheet.create({
  container: {
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f5c3b",
    marginBottom: 16,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
    marginTop: 4,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#1f5c3b",
  },
  rowText: {
    fontSize: 14,
    color: "#1f5c3b",
    fontWeight: "700",
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "#1f5c3b",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },
  buttonText: {
    color: "#1f5c3b",
    fontWeight: "700",
    fontSize: 15,
  },
  logout: {
    backgroundColor: "#1f5c3b",
    marginTop: 4,
    shadowColor: "#1f5c3b",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});