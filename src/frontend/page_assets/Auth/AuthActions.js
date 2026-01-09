import { View, Text, TouchableOpacity } from "react-native";

export default function AuthActions({
  isLoginMode,
  submitAuth,
  loginUserWithGoogle,
}) {
  return (
    <View className="mt-2">
      <TouchableOpacity
        onPress={submitAuth}
        className="bg-darkgreen py-3 rounded-xl"
      >
        <Text className="text-fundal text-center font-semibold text-lg">
          {isLoginMode ? "Log in" : "Sign up"}
        </Text>
      </TouchableOpacity>

      <Text className="text-center my-4 text-darkgreen">or</Text>

      <TouchableOpacityn
        onPress={loginUserWithGoogle}
        className="bg-bigbox py-3 rounded-xl border border-smallbox"
      >
        <Text className="text-center font-medium text-darkgreen">
          Continue with Google
        </Text>
      </TouchableOpacity>
    </View>
  );
}
