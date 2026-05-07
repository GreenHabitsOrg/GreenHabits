import { StyleSheet } from 'react-native';
import { colors } from '../colors';

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 20, 0.36)',
  },
  modalContent: {
    backgroundColor: colors.fundal,
    borderRadius: 24,
    padding: 24,
    width: '86%',
    maxWidth: 420,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(197, 217, 208, 0.5)',
  },
  avatarRing: {
    width: 74,
    height: 74,
    borderRadius: 37,
    padding: 3,
    backgroundColor: '#C5D9D0',
    marginBottom: 12,
    overflow: 'hidden',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.darkgreen,
    marginBottom: 6,
  },
  username: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 18,
  },
  statsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 20,
  },
  statBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.bigbox,
  },
  statIcon: {
    fontSize: 13,
  },
  statText: {
    fontSize: 13,
    color: colors.darkgreen,
    fontWeight: '700',
  },
  removeButton: {
    width: '100%',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(211, 47, 47, 0.14)',
    borderWidth: 1.5,
    borderColor: 'rgba(211, 47, 47, 0.3)',
    marginBottom: 10,
  },
  removeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#B3261E',
  },
  closeButton: {
    width: '100%',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#255938',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    resizeMode: 'cover',
  },
});

export default styles;
