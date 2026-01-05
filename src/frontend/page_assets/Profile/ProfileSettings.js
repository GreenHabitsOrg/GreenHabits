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

const ProfileSettings = () => {
  const [notificationsEnabled, setNotificationsEnabled] =
    useState(false);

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

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Change Email</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Change Password</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.logout]}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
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
    marginBottom: 16,
  },
  rowText: {
    fontSize: 14,
    color: "#2f3f32",
  },
  button: {
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#1f5c3b",
    alignItems: "center",
    backgroundColor: "#edf3ee",
  },
  buttonText: {
    color: "#1f5c3b",
    fontWeight: "500",
  },
  logout: {
    backgroundColor: "#1f5c3b",
  },
  logoutText: {
    color: "#fff",
    fontWeight: "600",
  },
});