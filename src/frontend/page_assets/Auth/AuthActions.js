import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from '@expo/vector-icons';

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

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#255938',
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryButtonText: {
    color: '#F5EFE6',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  buttonIcon: {
    marginLeft: 8,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(197, 217, 208, 0.5)',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#9CA89C',
    fontWeight: '500',
  },
  googleButton: {
    backgroundColor: 'rgba(245, 239, 230, 0.9)',
    paddingVertical: 14,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(197, 217, 208, 0.8)',
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  googleIcon: {
    marginRight: 10,
  },
  googleButtonText: {
    color: '#255938',
    fontSize: 16,
    fontWeight: '600',
  },
});
