import { View, TouchableOpacity, Text } from "react-native";
import styles from "./Styles/SocialAuthButtonsStyles";

export default function SocialAuthButtons({ googleAuth }) {
  return (
    <View style={styles.container}>
      {/* GOOGLE */}
      <TouchableOpacity
        onPress={googleAuth}
        style={[styles.socialButton, styles.socialButtonGoogle]}
        activeOpacity={0.85}
      >
        <Text style={styles.socialButtonText}>
          Continue with Google
        </Text>
      </TouchableOpacity>

      {/* APPLE (placeholder) */}
      <TouchableOpacity
        style={styles.socialButton}
        activeOpacity={0.85}
      >
        <Text style={styles.socialButtonText}>
          Continue with Apple
        </Text>
      </TouchableOpacity>
    </View>
  );
}
