import { Modal, View, Text, Pressable } from "react-native";
import { BlurView } from "expo-blur";

export default function PopupRedeem({
  showPopup,
  closePopup,
  redeemedReward,
  giftMode,
}) {
  return (
    <Modal
      visible={showPopup}
      transparent
      animationType="fade"
      onRequestClose={closePopup}
    >
      {/* Background blur + overlay */}
      <Pressable
        onPress={closePopup}
        className="absolute inset-0"
      >
        <BlurView
          intensity={30}
          tint="dark"
          className="absolute inset-0"
        />
        <View className="absolute inset-0 bg-black/40" />
      </Pressable>

      {/* Popup container */}
      <View className="flex-1 items-center justify-center px-4">
        <View className="bg-bigbox border border-smallbox rounded-2xl p-6 w-full max-w-md">
          {/* Icon */}
          <Text className="text-4xl text-center mb-3">
            {giftMode ? "🎁" : "🎉"}
          </Text>

          {/* Title */}
          <Text className="text-2xl font-bold text-center text-darkgreen mb-2">
            {giftMode ? "Gift Sent!" : "Congratulations!"}
          </Text>

          {/* Main message */}
          <Text className="text-center text-base text-darkgreen mb-3">
            {giftMode ? (
              <>
                Your reward will be gifted:{"\n"}
                <Text className="font-semibold">
                  {redeemedReward?.name}
                </Text>
              </>
            ) : (
              <>
                You've successfully redeemed:{"\n"}
                <Text className="font-semibold">
                  {redeemedReward?.name}
                </Text>
              </>
            )}
          </Text>

          {/* Secondary text */}
          <Text className="text-center text-darkgreen/80 mb-5">
            {giftMode
              ? "We'll let you and your recipient know once it's on the way!"
              : "Your reward will be granted soon. Thank you for taking sustainable action!"}
          </Text>

          {/* Close button */}
          <Pressable
            onPress={closePopup}
            className="bg-darkgreen py-3 rounded-lg mt-2"
          >
            <Text className="text-fundal text-center font-bold">
              Close
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
