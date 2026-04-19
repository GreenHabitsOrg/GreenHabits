import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5EFE6",
    position: "relative",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  backgroundBlobTop: {
    position: "absolute",
    top: -80,
    left: -80,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: "#C5D9D0",
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
  },
  backgroundBlobBottom: {
    position: "absolute",
    bottom: -100,
    right: -50,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: "#E9DCC3",
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
  },
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "300",
    color: "#255938",
  },
  headerTitleAccent: {
    fontSize: 40,
    fontWeight: "800",
    color: "#255938",
    marginTop: -5,
    textShadowColor: "rgba(37, 89, 56, 0.1)",
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  subHeader: {
    color: "#B39283",
    paddingHorizontal: 24,
    marginBottom: 20,
    marginTop: 5,
    fontSize: 14,
    fontWeight: "600",
  },
  pointsBadge: {
    backgroundColor: "#255938",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#255938",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  pointsValue: {
    color: "#F5EFE6",
    fontWeight: "bold",
    fontSize: 20,
  },
  pointsLabel: {
    color: "#C5D9D0",
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  emptyStateText: {
    color: "#255938",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  emptyStateSubText: {
    color: "#B39283",
    textAlign: "center",
    lineHeight: 22,
  },
  safeArea: {
    flex: 1,
  },
  filterControlsContainer: {
    zIndex: 10,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    paddingTop: 10,
  },
  rewardCardContainer: {
    marginBottom: 16,
  },
});

export default styles;
