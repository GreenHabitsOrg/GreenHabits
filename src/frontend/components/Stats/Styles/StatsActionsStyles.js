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
  actionCard: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 12,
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
