import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    marginBottom: 16,
    zIndex: 50,
    position: "relative",
  },
  backdropPressable: {
    position: "absolute",
    top: -1000,
    left: -1000,
    right: -1000,
    bottom: -1000,
    backgroundColor: "transparent",
    zIndex: 0,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    zIndex: 10,
  },
  controlButtonBase: {
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#255938",
  },
  categoryButton: {
    flex: 1,
    paddingHorizontal: 12,
  },
  smallControlButton: {
    paddingHorizontal: 16,
  },
  controlButtonDark: {
    backgroundColor: "#255938",
  },
  controlButtonLight: {
    backgroundColor: "#FFFFFF",
  },
  controlButtonText: {
    fontWeight: "600",
    fontSize: 12,
  },
  controlButtonTextDark: {
    color: "#255938",
  },
  controlButtonTextLight: {
    color: "#FFFFFF",
  },
  categoriesDropdown: {
    position: "absolute",
    left: 24,
    top: 48,
    width: 256,
    backgroundColor: "#DDE6DE",
    borderColor: "#255938",
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
    zIndex: 20,
    shadowColor: "#000000",
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  categoriesDropdownMaxHeight: {
    maxHeight: 250,
  },
  emptyStateContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  emptyStateText: {
    color: "#255938",
    fontWeight: "600",
    textAlign: "center",
  },
  categoryOption: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#C5D9D0",
  },
  optionSelected: {
    backgroundColor: "#B39283",
  },
  optionText: {
    fontWeight: "600",
    color: "#255938",
  },
  optionTextSelected: {
    color: "#FFFFFF",
  },
  sortDropdown: {
    position: "absolute",
    right: 24,
    top: 48,
    width: 192,
    backgroundColor: "#DDE6DE",
    borderColor: "#255938",
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
    zIndex: 20,
    shadowColor: "#000000",
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  sortOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sortOptionTop: {
    borderBottomWidth: 1,
    borderBottomColor: "#C5D9D0",
  },
  sortOptionText: {
    fontWeight: "600",
    textAlign: "center",
    color: "#255938",
  },
});

export default styles;
