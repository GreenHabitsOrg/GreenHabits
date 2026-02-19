import { View, TextInput, StyleSheet } from "react-native";
import { Ionicons } from '@expo/vector-icons';

export default function AuthInputs({
  isLoginMode,
  email,
  setEmail,
  password,
  displayName,     
  setDisplayName, 
  setPassword,
  confirmPassword,
  setConfirmPassword,
}) {
  return (
    <View style={styles.container}>
      {!isLoginMode && (
        <View style={styles.inputWrapper}>
          <Ionicons name="person-outline" size={20} color="#6B7A6B" style={styles.icon} />
          <TextInput
            placeholder="Username"
            value={displayName}           
            onChangeText={setDisplayName}
            style={styles.input}
            placeholderTextColor="#9CA89C"
          />
        </View>
      )}

      <View style={styles.inputWrapper}>
        <Ionicons name="mail-outline" size={20} color="#6B7A6B" style={styles.icon} />
        <TextInput
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
          placeholderTextColor="#9CA89C"
        />
      </View>

      <View style={styles.inputWrapper}>
        <Ionicons name="lock-closed-outline" size={20} color="#6B7A6B" style={styles.icon} />
        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          placeholderTextColor="#9CA89C"
        />
      </View>

      {!isLoginMode && (
        <View style={styles.inputWrapper}>
          <Ionicons name="shield-checkmark-outline" size={20} color="#6B7A6B" style={styles.icon} />
          <TextInput
            placeholder="Confirm password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            style={styles.input}
            placeholderTextColor="#9CA89C"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 239, 230, 0.9)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(197, 217, 208, 0.5)',
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#255938',
    fontWeight: '500',
  },
});
