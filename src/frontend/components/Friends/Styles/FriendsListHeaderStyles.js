import { StyleSheet } from 'react-native';
import { colors } from '../colors';

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleWrap: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.18)',
    shadowColor: colors.darkgreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.darkgreen,
    letterSpacing: 1.2,
  },
  sectionTitleUnderline: {
    marginTop: 4,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(37, 89, 56, 0.3)',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  addButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  requestsButton: {
    backgroundColor: 'rgba(245, 239, 230, 0.85)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.3)',
  },
  requestsButtonWrapper: {
    position: 'relative',
  },
  requestsNotificationDot: {
    position: 'absolute',
    top: -7,
    right: -7,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#e53935',
    borderWidth: 1.5,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  requestsNotificationText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 12,
  },
  requestsButtonText: {
    color: colors.darkgreen,
    fontWeight: '700',
    fontSize: 14,
  },
});

export default styles;