import { Modal, View, Text, Pressable } from "react-native";
import { BlurView } from "expo-blur";

export default function DetailsModal({ showDetails, setShowDetails }) {
  const visible = !!showDetails;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => setShowDetails(null)}
    >
      {/* Background blur */}
      <Pressable
        onPress={() => setShowDetails(null)}
        className="absolute inset-0"
      >
        <BlurView
          intensity={30}
          tint="light"
          className="absolute inset-0"
        />
        <View className="absolute inset-0 bg-white/20" />
      </Pressable>

      {/* Modal content */}
      <View className="flex-1 items-center justify-center px-4">
        <View className="bg-bigbox border border-smallbox rounded-2xl p-6 w-full max-w-md items-center">
          {/* Icon */}
          <Text className="text-5xl mb-3">
            {showDetails?.icon}
          </Text>

          {/* Title */}
          <Text className="text-2xl font-bold text-darkgreen mb-2 text-center">
            {showDetails?.name}
          </Text>

          {/* Description */}
          <Text className="text-base text-center text-darkgreen/80 mb-3">
            {showDetails?.description}
          </Text>

          {/* Points & type */}
          <View className="mb-4 items-center">
            <Text className="font-semibold text-darkgreen">
              {showDetails?.points} points
            </Text>
            <Text className="text-xs text-darkgreen/70 mt-1">
              {showDetails?.isDigital
                ? "Digital delivery"
                : "Shipped or picked up"}
            </Text>
          </View>

          {/* Close button */}
          <Pressable
            onPress={() => setShowDetails(null)}
            className="bg-darkgreen px-6 py-3 rounded-lg"
          >
            <Text className="text-fundal font-bold">
              Close
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
