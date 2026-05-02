import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1f5c3b",
    marginBottom: 16,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  subSectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1f5c3b",
    marginBottom: 8,
    marginTop: 6,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
    marginTop: 4,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#1f5c3b",
  },
  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginBottom: 12,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#1f5c3b",
  },
  rowDisabled: {
    opacity: 0.5,
  },
  rowText: {
    fontSize: 14,
    color: "#1f5c3b",
    fontWeight: "700",
  },
  pickerContainer: {
    flex: 1,
    alignItems: "flex-end",
  },
  picker: {
    height: 36,
    width: 140,
    color: "#1f5c3b",
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "#1f5c3b",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },
  buttonText: {
    color: "#1f5c3b",
    fontWeight: "700",
    fontSize: 15,
  },
  logout: {
    backgroundColor: "#1f5c3b",
    marginTop: 4,
    shadowColor: "#1f5c3b",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});

export default styles;
