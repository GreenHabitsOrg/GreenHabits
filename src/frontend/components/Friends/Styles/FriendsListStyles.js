import { StyleSheet } from 'react-native';
import { colors } from '../colors';

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  friendsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(197, 217, 208, 0.3)',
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