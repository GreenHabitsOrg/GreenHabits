import { TouchableOpacity, Text } from "react-native";

export default function AuthSubmitButton({ isLoginMode, submitAuth }) {
  return (
    <TouchableOpacity
      onPress={submitAuth}
      className="w-full bg-darkgreen py-3 rounded-full mt-2"
      activeOpacity={0.85}
    >
      <Text className="text-fundal text-center font-semibold text-lg">
        {isLoginMode ? "Log in" : "Sign up"}
      </Text>
    </TouchableOpacity>
  );
}
