import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#DDE6DE",
    borderColor: "#C5D9D0",
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  heading: {
    fontWeight: "800",
    color: "#255938",
    marginBottom: 12,
  },
  separator: {
    height: 1,
    backgroundColor: "#C5D9D0",
    marginVertical: 8,
  },
  itemContainer: {
    paddingVertical: 8,
  },
  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  rewardIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  rewardName: {
    fontWeight: "600",
    color: "#255938",
    flex: 1,
  },
  statusText: {
    fontSize: 12,
    fontStyle: "italic",
    color: "rgba(37, 89, 56, 0.7)",
    marginBottom: 4,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  giftedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "#D1FAE5",
  },
  giftedBadgeText: {
    color: "#047857",
    fontSize: 12,
    fontWeight: "700",
  },
  reviewThanksText: {
    fontSize: 14,
    color: "#064E3B",
  },
  leaveReviewButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#C5D9D0",
    backgroundColor: "#E9DCC3",
  },
  leaveReviewButtonText: {
    color: "#255938",
    fontSize: 12,
    fontWeight: "600",
  },
  absoluteFill: {
    ...StyleSheet.absoluteFillObject,
  },
  modalBackdropPressable: {
    ...StyleSheet.absoluteFillObject,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  modalCenterContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: "#DDE6DE",
    borderColor: "#C5D9D0",
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 384,
    alignItems: "center",
  },
  modalTitle: {
    fontWeight: "700",
    fontSize: 18,
    color: "#255938",
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: "row",
    gap: 4,
    marginBottom: 12,
  },
  starActive: {
    fontSize: 30,
    color: "#FACC15",
  },
  starInactive: {
    fontSize: 30,
    color: "#D1D5DB",
  },
  commentInput: {
    width: "100%",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#C5D9D0",
    padding: 12,
    marginBottom: 12,
    color: "#255938",
  },
  submitButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  submitButtonEnabled: {
    backgroundColor: "#255938",
  },
  submitButtonDisabled: {
    backgroundColor: "rgba(37, 89, 56, 0.5)",
  },
  submitButtonText: {
    color: "#F5EFE6",
    fontWeight: "700",
  },
  cancelButton: {
    marginTop: 12,
  },
  cancelButtonText: {
    fontSize: 12,
    color: "#255938",
    textDecorationLine: "underline",
  },
});

export default styles;
