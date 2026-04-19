import { Modal, View, Text, Pressable } from "react-native";
import { BlurView } from "expo-blur";
import styles from "./Styles/PopupRedeemStyles";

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
        style={styles.backdropPressable}
      >
        <BlurView
          intensity={30}
          tint="dark"
          style={styles.absoluteFill}
        />
        <View style={styles.backdropOverlay} />
      </Pressable>

      {/* Popup container */}
      <View style={styles.centerContainer}>
        <View style={styles.card}>
          {/* Icon */}
          <Text style={styles.icon}>
            {giftMode ? "🎁" : "🎉"}
          </Text>

          {/* Title */}
          <Text style={styles.title}>
            {giftMode ? "Gift Sent!" : "Congratulations!"}
          </Text>

          {/* Main message */}
          <Text style={styles.mainMessage}>
            {giftMode ? (
              <>
                Your reward will be gifted:{"\n"}
                <Text style={styles.boldText}>
                  {redeemedReward?.name}
                </Text>
              </>
            ) : (
              <>
                You've successfully redeemed:{"\n"}
                <Text style={styles.boldText}>
                  {redeemedReward?.name}
                </Text>
              </>
            )}
          </Text>

          {/* Secondary text */}
          <Text style={styles.secondaryText}>
            {giftMode
              ? "We'll let you and your recipient know once it's on the way!"
              : "Your reward will be granted soon. Thank you for taking sustainable action!"}
          </Text>

          {/* Close button */}
          <Pressable
            onPress={closePopup}
            style={styles.closeButton}
          >
            <Text style={styles.closeButtonText}>
              Close
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
