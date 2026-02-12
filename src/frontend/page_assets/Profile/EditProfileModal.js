import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { userService } from "../../../api/User/userService";
import * as ImagePicker from "expo-image-picker";
import { auth } from "../../../firebase_config/firebase";
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";

const EditProfileModal = ({ visible, onClose, profile, onProfileUpdated }) => {
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "We need access to your gallery to select a photo.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        setPhotoURL(result.assets[0].uri);
      }
    } catch (err) {
      console.error("[EditProfileModal] pickImage error", err);
      Alert.alert("Error", "Could not open gallery.");
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert("Error", "Name cannot be empty");
      return;
    }

    // Validate password fields if user wants to change password
    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword.trim()) {
        Alert.alert("Error", "Please enter your current password");
        return;
      }

      if (!newPassword.trim() || newPassword.length < 6) {
        Alert.alert("Error", "New password must be at least 6 characters long");
        return;
      }

      if (newPassword !== confirmPassword) {
        Alert.alert("Error", "New passwords do not match");
        return;
      }

      if (currentPassword === newPassword) {
        Alert.alert("Error", "New password must be different from current password");
        return;
      }
    }

    setLoading(true);

    try {
      // Update profile info
      const updates = {
        displayName: displayName.trim(),
        photoURL: photoURL?.trim?.() || photoURL || null,
        bio: bio.trim() || null,
      };

      await userService.updateProfileInfo(profile.uid, updates);

      // Change password if fields are filled
      if (currentPassword && newPassword) {
        const user = auth.currentUser;

        if (!user || !user.email) {
          throw new Error("User not authenticated");
        }

        // Re-authenticate user
        const credential = EmailAuthProvider.credential(
          user.email,
          currentPassword
        );

        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
      }

      Alert.alert("Success", "Profile updated successfully!", [
        {
          text: "OK",
          onPress: () => {
            onProfileUpdated();
            onClose();
          },
        },
      ]);
    } catch (error) {
      console.error("[EditProfileModal] Error:", error);
      
      // Firebase specific errors
      if (error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
        Alert.alert("Error", "Current password is incorrect");
      } else if (error.code === "auth/weak-password") {
        Alert.alert("Error", "New password is too weak");
      } else if (error.code === "auth/requires-recent-login") {
        Alert.alert(
          "Security Error",
          "For security reasons, please log out and log back in before changing your password"
        );
      } else if (error.code === "auth/email-already-in-use") {
        Alert.alert("Error", "This email is already in use by another account");
      } else if (error.code === "auth/invalid-email") {
        Alert.alert("Error", "Invalid email");
      } else {
        Alert.alert("Error", error.message || "Could not update profile");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContainer}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Your name"
                autoCapitalize="words"
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Profile Photo</Text>
              <View style={styles.photoRow}>
                <View style={styles.photoPlaceholder}>
                  {photoURL ? (
                    <Image source={{ uri: photoURL }} style={styles.photoPreview} />
                  ) : (
                    <Text style={styles.photoText}>Add a photo</Text>
                  )}
                </View>
                <TouchableOpacity
                  style={[styles.button, styles.galleryButton]}
                  onPress={pickImage}
                  disabled={loading}
                >
                  <Text style={styles.galleryButtonText}>Choose from gallery</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.helperText}>Tip: use a clear profile picture</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bio</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={bio}
                onChangeText={setBio}
                placeholder="Write a few words about yourself..."
                multiline
                numberOfLines={3}
                maxLength={150}
                editable={!loading}
              />
              <Text style={styles.helperText}>
                {bio.length}/150 characters
              </Text>
            </View>

            {!showPasswordSection ? (
              <TouchableOpacity
                style={styles.changePasswordButton}
                onPress={() => setShowPasswordSection(true)}
                disabled={loading}
              >
                <Text style={styles.changePasswordButtonText}>Change Password</Text>
              </TouchableOpacity>
            ) : (
              <>
                <View style={styles.divider} />
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Change Password</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setShowPasswordSection(false);
                      setCurrentPassword("");
                      setNewPassword("");
                      setConfirmPassword("");
                    }}
                    disabled={loading}
                  >
                    <Text style={styles.cancelSectionText}>Cancel</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Current Password</Text>
                  <TextInput
                    style={styles.input}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    placeholder="Enter current password"
                    secureTextEntry
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>New Password</Text>
                  <TextInput
                    style={styles.input}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Enter new password"
                    secureTextEntry
                    autoCapitalize="none"
                    editable={!loading}
                  />
                  <Text style={styles.helperText}>
                    Minimum 6 characters
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Confirm New Password</Text>
                  <TextInput
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Re-enter new password"
                    secureTextEntry
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
              </>
            )}

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.saveButton, loading && styles.disabledButton]}
                onPress={handleSave}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default EditProfileModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#f0e6d8",
    borderRadius: 24,
    padding: 24,
    width: "90%",
    maxHeight: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1f5c3b",
    marginBottom: 24,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2f3f32",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
    color: "#2f3f32",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  helperText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#d0d0d0",
    marginVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f5c3b",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  cancelSectionText: {
    fontSize: 14,
    color: "#d9534f",
    fontWeight: "600",
  },
  changePasswordButton: {
    backgroundColor: "#f9f9f9",
    borderWidth: 1.5,
    borderColor: "#1f5c3b",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 16,
  },
  changePasswordButtonText: {
    color: "#1f5c3b",
    fontSize: 15,
    fontWeight: "700",
  },
  photoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  photoPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#e4e4e4",
    borderWidth: 1,
    borderColor: "#c9c9c9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    overflow: "hidden",
  },
  photoPreview: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  photoText: {
    fontSize: 12,
    color: "#777",
    textAlign: "center",
    paddingHorizontal: 6,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 28,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#f5f5f5",
    borderWidth: 1.5,
    borderColor: "#ddd",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "700",
  },
  saveButton: {
    backgroundColor: "#1f5c3b",
    shadowColor: "#1f5c3b",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.6,
  },
  galleryButton: {
    backgroundColor: "#1f5c3b",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 1,
    shadowColor: "#1f5c3b",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  galleryButtonText: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 14,
  },
});
