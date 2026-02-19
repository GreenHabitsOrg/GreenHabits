import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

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

const styles = StyleSheet.create({
  container: {
    marginTop: 28,
    alignItems: 'center',
  },
  divider: {
    width: 80,
    height: 4,
    backgroundColor: 'rgba(197, 217, 208, 0.4)',
    borderRadius: 2,
    marginBottom: 20,
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  questionText: {
    fontSize: 15,
    color: '#6B7A6B',
    fontWeight: '500',
    marginRight: 6,
  },
  linkButton: {
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  linkText: {
    fontSize: 15,
    color: '#255938',
    fontWeight: '800',
  },
});
