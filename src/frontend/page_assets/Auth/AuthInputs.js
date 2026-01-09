import { View, TextInput } from "react-native";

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
    <View>
      {!isLoginMode && (
        <TextInput
          placeholder="Username"
          value={displayName}           
          onChangeText={setDisplayName}
          className="bg-smallbox rounded-lg px-4 py-3 mb-3 text-darkgreen"
          placeholderTextColor="#255938"
        />
      )}

      <TextInput
        placeholder="Email or mobile number"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        className="bg-smallbox rounded-lg px-4 py-3 mb-3 text-darkgreen"
        placeholderTextColor="#255938"
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        className="bg-smallbox rounded-lg px-4 py-3 mb-3 text-darkgreen"
        placeholderTextColor="#255938"
      />

      {!isLoginMode && (
        <TextInput
          placeholder="Confirm password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          className="bg-smallbox rounded-lg px-4 py-3 mb-3 text-darkgreen"
          placeholderTextColor="#255938"
        />
      )}
    </View>
  );
}
