import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  InteractionManager,
} from "react-native";
import { userService } from "../../../api/User/userService";
import * as ImagePicker from "expo-image-picker";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, storage } from "../../../firebase_config/firebase";
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import styles from "./Styles/EditProfileModalStyles";

const EditProfileModal = ({ visible, onClose, profile, onProfileUpdated }) => {
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [loading, setLoading] = useState(false);

  const closeModal = () => {
    Keyboard.dismiss();
    InteractionManager.runAfterInteractions(() => {
      onClose();
    });
  };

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
      let resolvedPhotoURL = photoURL?.trim?.() || photoURL || null;
      const isLocalUri =
        resolvedPhotoURL &&
        (resolvedPhotoURL.startsWith("file://") ||
          resolvedPhotoURL.startsWith("content://"));

      if (isLocalUri) {
        const response = await fetch(resolvedPhotoURL);
        const blob = await response.blob();
        const storageRef = ref(
          storage,
          `profilePhotos/${profile.uid}/${Date.now()}.jpg`
        );
        await uploadBytes(storageRef, blob);
        resolvedPhotoURL = await getDownloadURL(storageRef);
      }

      const updates = {
        displayName: displayName.trim(),
        photoURL: resolvedPhotoURL,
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
            closeModal();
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
      onRequestClose={closeModal}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContainer}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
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
                onPress={closeModal}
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
