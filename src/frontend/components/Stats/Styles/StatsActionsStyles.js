import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,
  },
  emptyText: {
    color: '#6B8F76',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
  actionsGrid: {
    gap: 8,
  },
  allTimeBox: {
    position: 'relative',
    backgroundColor: '#E9F0E8',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.18)',
    borderLeftWidth: 4,
    borderLeftColor: '#255938',
    shadowColor: '#1A3D2A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 7,
    overflow: 'hidden',
  },
  allTimeAccent: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(197, 217, 208, 0.65)',
  },
  allTimeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    zIndex: 1,
  },
  allTimeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#255938',
    letterSpacing: 0.2,
  },
  allTimeBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F5EFE6',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    backgroundColor: '#255938',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  allTimeScroll: {
    maxHeight: 320,
  },
  allTimeContent: {
    gap: 8,
    paddingBottom: 2,
    zIndex: 1,
  },
  actionCard: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 12,
  },
  actionCardCompact: {
    backgroundColor: '#F5EFE6',
    borderWidth: 1,
    borderColor: 'rgba(179, 146, 131, 0.25)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    minHeight: 56,
    shadowColor: '#0D2B1E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  iconContainerCompact: {
    backgroundColor: 'rgba(37, 89, 56, 0.16)',
  },
  actionLabelCompact: {
    color: '#1A3D2A',
  },
  actionTimesCompact: {
    color: '#6B8F76',
  },
  co2ContainerCompact: {
    backgroundColor: 'rgba(233, 220, 195, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(179, 146, 131, 0.4)',
  },
  co2ValueCompact: {
    color: '#8C6A57',
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(37, 89, 56, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  icon: {
    fontSize: 16,
  },
  actionInfo: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#255938',
    marginBottom: 2,
  },
  actionTimes: {
    fontSize: 11,
    color: '#6B8F76',
    fontWeight: '500',
  },
  co2Container: {
    backgroundColor: 'rgba(179, 146, 131, 0.15)',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  co2Value: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B39283',
  },
});

export default styles;
