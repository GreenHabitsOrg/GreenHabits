import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 16,
    marginBottom: 20,
    padding: 20,
    overflow: "hidden",
  },
  card: {
    backgroundColor: "rgba(221, 230, 222, 0.65)",
    borderColor: "#ffffff",
    borderWidth: 1.5,
    opacity: 1,
  },
  cardDisabled: {
    opacity: 0.7,
  },
  favoriteButton: {
    position: "absolute",
    right: 16,
    top: 16,
    zIndex: 10,
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 24,
  },
  favoriteIconActive: {
    color: "#B39283",
  },
  favoriteIconInactive: {
    color: "rgba(37, 89, 56, 0.2)",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingRight: 32,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 24,
  },
  rewardName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#255938",
    flexShrink: 1,
  },
  description: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
    color: "#5c7a65",
  },
  progressTrack: {
    height: 8,
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 16,
  },
  progressFillBase: {
    width: "0%",
    height: "100%",
    borderRadius: 999,
  },
  progressFillOpacity: {
    opacity: 0.9,
  },
  progressFillRedeemable: {
    backgroundColor: "#255938",
  },
  progressFillLocked: {
    backgroundColor: "#B39283",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  costLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    color: "#B39283",
  },
  costValue: {
    fontWeight: "700",
    fontSize: 18,
    color: "#255938",
  },
  costUnit: {
    fontSize: 14,
    fontWeight: "400",
    color: "#5c7a65",
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 12,
  },
  redeemButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#255938",
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  redeemButtonEnabled: {
    backgroundColor: "#255938",
    shadowOpacity: 0.3,
    elevation: 4,
  },
  redeemButtonDisabled: {
    backgroundColor: "#C5D9D0",
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonTextBase: {
    fontWeight: "700",
    fontSize: 14,
  },
  redeemButtonTextEnabled: {
    color: "#F5EFE6",
  },
  redeemButtonTextDisabled: {
    color: "#255938",
  },
  giftButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: "transparent",
  },
  giftButtonEnabled: {
    borderColor: "#B39283",
  },
  giftButtonDisabled: {
    borderColor: "#C5D9D0",
  },
  giftButtonTextEnabled: {
    color: "#B39283",
  },
  giftButtonTextDisabled: {
    color: "#9ca3af",
  },
});

export default styles;
