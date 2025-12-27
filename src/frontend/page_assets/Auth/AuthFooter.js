import { View, Text, TouchableOpacity } from "react-native";

export default function AuthFooter({ isLoginMode, setIsLoginMode }) {
  return (
    <View className="mt-4 flex-row justify-center">
      <Text className="text-darkgreen">
        {isLoginMode ? "New here? " : "Already have an account? "}
      </Text>

      <TouchableOpacity onPress={() => setIsLoginMode(!isLoginMode)}>
        <Text className="text-darkgreen font-semibold">
          {isLoginMode ? "Create new account" : "Log in"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
