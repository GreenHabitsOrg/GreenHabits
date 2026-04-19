import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  absoluteFill: {
    ...StyleSheet.absoluteFillObject,
  },
  backdropPressable: {
    ...StyleSheet.absoluteFillObject,
  },
  backdropOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: "#DDE6DE",
    borderColor: "#C5D9D0",
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 448,
    alignItems: "center",
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#255938",
    marginBottom: 8,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    color: "rgba(37, 89, 56, 0.8)",
    marginBottom: 12,
  },
  pointsContainer: {
    marginBottom: 16,
    alignItems: "center",
  },
  pointsText: {
    fontWeight: "600",
    color: "#255938",
  },
  deliveryText: {
    fontSize: 12,
    color: "rgba(37, 89, 56, 0.7)",
    marginTop: 4,
  },
  closeButton: {
    backgroundColor: "#255938",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  closeButtonText: {
    color: "#F5EFE6",
    fontWeight: "700",
  },
});

export default styles;
