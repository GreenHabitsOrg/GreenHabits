import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 20,
  },
  gradientCard: {
    borderRadius: 24,
    padding: 28,
    minHeight: 220,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  decorativeCircle1: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    top: -30,
    right: -30,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    bottom: -20,
    left: -20,
  },
  content: {
    position: 'relative',
    zIndex: 1,
    justifyContent: 'space-between',
    flex: 1,
  },
  topSection: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '600',
    color: '#C5D9D0',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F5EFE6',
    lineHeight: 34,
  },
  messageBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(197, 217, 208, 0.2)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(197, 217, 208, 0.3)',
  },
  messageIcon: {
    fontSize: 56,
    marginRight: 16,
  },
  messageContent: {
    flex: 1,
  },
  messageTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F5EFE6',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 12,
    color: '#C5D9D0',
    lineHeight: 16,
    fontWeight: '500',
  },
});

export const getMessageIconSpinStyle = (spin) => ({
  transform: [{ rotate: spin }],
});

export default styles;
