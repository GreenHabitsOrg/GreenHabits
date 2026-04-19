import { View, TextInput } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import styles from "./Styles/AuthInputsStyles";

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
