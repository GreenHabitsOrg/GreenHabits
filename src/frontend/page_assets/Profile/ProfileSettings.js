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
      <View style={styles.row}>
        <Text style={styles.rowText}>Allow notifications</Text>
        <Switch
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
          trackColor={{ false: "#ccc", true: "#c6e2d3" }}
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
        <Text style={styles.logoutText}>Log out</Text>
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
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  rowText: {
    fontSize: 15,
    color: "#2f3f32",
    fontWeight: "600",
  },
  button: {
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "#1f5c3b",
    alignItems: "center",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    color: "#1f5c3b",
    fontWeight: "600",
    fontSize: 15,
  },
  logout: {
    backgroundColor: "#1f5c3b",
    marginTop: 8,
    shadowColor: "#1f5c3b",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});