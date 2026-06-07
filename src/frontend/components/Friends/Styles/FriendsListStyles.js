import { StyleSheet } from 'react-native';
import { colors } from '../colors';

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  friendsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.15)',
    shadowColor: colors.darkgreen,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  scrollView: {
    maxHeight: 400,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.earth,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});

export default styles;