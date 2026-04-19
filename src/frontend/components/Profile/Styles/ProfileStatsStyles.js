import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f5c3b",
    marginBottom: 16,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 4,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(31, 92, 59, 0.1)",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
  },
  value: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1f5c3b",
    marginBottom: 4,
  },
  label: {
    fontSize: 10,
    color: "#666",
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 13,
  },
});

export const getIconBackgroundStyle = (color) => ({
  backgroundColor: `${color}15`,
});

export default styles;
