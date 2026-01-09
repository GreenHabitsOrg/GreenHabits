import { View, Text, Image } from "react-native";

export default function AuthHeader({ isLoginMode }) {
  return (
    <View className="items-center mb-6">
      {/* Logo */}
      <View className="w-96 h-36 mb-16 overflow-hidden shadow-lg rounded-2xl">
        <Image
          source={require("./logo.png")}
          resizeMode="contain"
          className="w-full h-full"
        />
      </View>

      {/* Title */}
      <Text className="text-2xl font-bold text-darkgreen text-center">
        {isLoginMode
          ? "Log into Green Habits"
          : "Get started on Green Habits"}
      </Text>

      {/* Subtitle */}
      <Text className="text-darkgreen text-center mt-2 px-6">
        {isLoginMode
          ? "Enter your email and password to log in"
          : "Create your account to make the Earth greener"}
      </Text>
    </View>
  );
}
