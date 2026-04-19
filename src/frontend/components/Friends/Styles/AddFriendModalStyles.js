import { StyleSheet } from 'react-native';
import { colors } from '../colors';

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  blurView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: colors.fundal,
    borderRadius: 24,
    padding: 28,
    width: '85%',
    maxWidth: 400,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    alignItems: 'center',
  },
  modalEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#7A8B82',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  input: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: colors.darkgreen,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#C5D9D0',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'rgba(197, 217, 208, 0.3)',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C5D9D0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.darkgreen,
  },
  addButtonContainer: {
    flex: 1,
  },
  addButton: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  disabledText: {
    color: '#B39283',
  },
});

export default styles;
