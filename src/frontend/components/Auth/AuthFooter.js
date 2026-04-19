import { View, Text, TouchableOpacity } from "react-native";
import styles from "./Styles/AuthFooterStyles";

export default function AuthFooter({ isLoginMode, setIsLoginMode }) {
  return (
    <View style={styles.container}>
      <View style={styles.divider} />
      
      <View style={styles.textContainer}>
        <Text style={styles.questionText}>
          {isLoginMode ? "Don't have an account?" : "Already have an account?"}
        </Text>

        <TouchableOpacity 
          onPress={() => setIsLoginMode(!isLoginMode)}
          style={styles.linkButton}
          activeOpacity={0.7}
        >
          <Text style={styles.linkText}>
            {isLoginMode ? "Sign up" : "Sign in"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
