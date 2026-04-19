import { Modal, View, Text, Pressable } from "react-native";
import { BlurView } from "expo-blur";
import styles from "./Styles/DetailsModalStyles";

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
        style={styles.backdropPressable}
      >
        <BlurView
          intensity={30}
          tint="light"
          style={styles.absoluteFill}
        />
        <View style={styles.backdropOverlay} />
      </Pressable>

      {/* Modal content */}
      <View style={styles.centerContainer}>
        <View style={styles.card}>
          {/* Icon */}
          <Text style={styles.icon}>
            {showDetails?.icon}
          </Text>

          {/* Title */}
          <Text style={styles.title}>
            {showDetails?.name}
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            {showDetails?.description}
          </Text>

          {/* Points & type */}
          <View style={styles.pointsContainer}>
            <Text style={styles.pointsText}>
              {showDetails?.points} points
            </Text>
            <Text style={styles.deliveryText}>
              {showDetails?.isDigital
                ? "Digital delivery"
                : "Shipped or picked up"}
            </Text>
          </View>

          {/* Close button */}
          <Pressable
            onPress={() => setShowDetails(null)}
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
