import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    marginTop: 28,
    alignItems: 'center',
  },
  divider: {
    width: 80,
    height: 4,
    backgroundColor: 'rgba(197, 217, 208, 0.4)',
    borderRadius: 2,
    marginBottom: 20,
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  questionText: {
    fontSize: 15,
    color: '#6B7A6B',
    fontWeight: '500',
    marginRight: 6,
  },
  linkButton: {
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  linkText: {
    fontSize: 15,
    color: '#255938',
    fontWeight: '800',
  },
});

export default styles;