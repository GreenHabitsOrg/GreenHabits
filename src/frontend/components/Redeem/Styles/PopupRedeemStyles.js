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
    backgroundColor: "rgba(0, 0, 0, 0.4)",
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
  },
  icon: {
    fontSize: 36,
    textAlign: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: "#255938",
    marginBottom: 8,
  },
  mainMessage: {
    textAlign: "center",
    fontSize: 16,
    color: "#255938",
    marginBottom: 12,
  },
  boldText: {
    fontWeight: "600",
  },
  secondaryText: {
    textAlign: "center",
    color: "rgba(37, 89, 56, 0.8)",
    marginBottom: 20,
  },
  closeButton: {
    backgroundColor: "#255938",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  closeButtonText: {
    color: "#F5EFE6",
    textAlign: "center",
    fontWeight: "700",
  },
});

export default styles;
