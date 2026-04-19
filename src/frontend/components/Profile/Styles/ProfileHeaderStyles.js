import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    paddingBottom: 0,
  },
  avatarContainer: {
    marginRight: 16,
    position: "relative",
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: "#255938",
  },
  onlineBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#4ade80",
    borderWidth: 3,
    borderColor: "#fff",
  },
  infoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    fontSize: 24,
    fontWeight: "800",
    color: "#255938",
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  email: {
    fontSize: 13,
    color: "#B39283",
    marginBottom: 4,
    fontWeight: "500",
  },
  bioContainer: {
    backgroundColor: "transparent",
    paddingHorizontal: 0,
    paddingVertical: 0,
    paddingTop: 4,
    marginTop: 0,
  },
  bio: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    fontWeight: "400",
    letterSpacing: 0.2,
  },
});

export default styles;
