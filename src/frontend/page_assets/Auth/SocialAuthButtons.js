import { View, TouchableOpacity, Text } from "react-native";

export default function SocialAuthButtons({ googleAuth }) {
  return (
    <View className="mt-3">
      {/* GOOGLE */}
      <TouchableOpacity
        onPress={googleAuth}
        className="w-full bg-bigbox py-3 rounded-md mb-3 border border-smallbox"
        activeOpacity={0.85}
      >
        <Text className="text-darkgreen text-center font-medium">
          Continue with Google
        </Text>
      </TouchableOpacity>

      {/* APPLE (placeholder) */}
      <TouchableOpacity
        className="w-full bg-bigbox py-3 rounded-md border border-smallbox"
        activeOpacity={0.85}
      >
        <Text className="text-darkgreen text-center font-medium">
          Continue with Apple
        </Text>
      </TouchableOpacity>
    </View>
  );
}
