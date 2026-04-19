import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import styles from "./Styles/AuthActionsStyles";

export default function AuthActions({
  isLoginMode,
  submitAuth,
  loginUserWithGoogle,
}) {
  return (
    <View style={styles.container}>
      {/* Primary Action Button */}
      <TouchableOpacity
        onPress={submitAuth}
        style={styles.primaryButton}
        activeOpacity={0.8}
      >
        <Text style={styles.primaryButtonText}>
          {isLoginMode ? "Log in" : "Create account"}
        </Text>
        <Ionicons name="arrow-forward" size={20} color="#F5EFE6" style={styles.buttonIcon} />
      </TouchableOpacity>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or continue with</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Google Button */}
      <TouchableOpacity
        onPress={loginUserWithGoogle}
        style={styles.googleButton}
        activeOpacity={0.8}
      >
        <Ionicons name="logo-google" size={20} color="#255938" style={styles.googleIcon} />
        <Text style={styles.googleButtonText}>Google</Text>
      </TouchableOpacity>
    </View>
  );
}
