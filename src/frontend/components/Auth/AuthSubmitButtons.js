import { TouchableOpacity, Text } from "react-native";
import styles from "./Styles/AuthSubmitButtonsStyles";

export default function AuthSubmitButton({ isLoginMode, submitAuth }) {
  return (
    <TouchableOpacity
      onPress={submitAuth}
      style={styles.submitButton}
      activeOpacity={0.85}
    >
      <Text style={styles.submitButtonText}>
        {isLoginMode ? "Log in" : "Sign up"}
      </Text>
    </TouchableOpacity>
  );
}
