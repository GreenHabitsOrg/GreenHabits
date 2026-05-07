import { StyleSheet } from 'react-native';
import { colors } from '../colors';

const styles = StyleSheet.create({
  requestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(197, 217, 208, 0.5)',
    overflow: 'hidden',
  },
  avatarRing: {
    width: 49,
    height: 49,
    borderRadius: 24.5,
    padding: 2,
    marginRight: 12,
    backgroundColor: '#C5D9D0',
    overflow: 'hidden',
  },
  avatarPlaceholder: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  requestInfo: {
    flex: 1,
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 3,
  },
  requestType: {
    fontSize: 12,
    color: colors.earth,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2d7a52',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptButtonDisabled: {
    backgroundColor: '#C5D9D0',
  },
  acceptButtonText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
  },
  declineButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(211, 47, 47, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(211, 47, 47, 0.3)',
  },
  declineButtonText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#D32F2F',
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(122, 139, 130, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(122, 139, 130, 0.3)',
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.earth,
  },
  disabledButton: {
    opacity: 0.5,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    resizeMode: 'cover',
  },
});

export default styles;