import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 100,
    paddingVertical: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 28,
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#255938',
  },
  listContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    padding: 12,
    marginBottom: 20,
  },
  userRowContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  topThreeRow: {
    paddingVertical: 18,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  currentUserRow: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  borderBottom: {},
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  topThreeRankBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  rankNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: '#757575',
  },
  topThreeRankNumber: {
    fontSize: 18,
    color: '#255938',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatarWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: '#DDE6DE',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  avatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#C5D9D0',
  },
  avatarPlaceholderText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#255938',
  },
  medalOverlay: {
    position: 'absolute',
    bottom: -4,
    right: -4,
  },
  medalBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  medalText: {
    fontSize: 14,
  },
  userInfo: {
    flex: 1,
    marginRight: 12,
  },
  userName: {
    fontWeight: '700',
    color: '#255938',
    fontSize: 16,
    marginBottom: 4,
  },
  topThreeName: {
    fontSize: 17,
    fontWeight: '800',
  },
  youBadgeTopLeft: {
    position: 'absolute',
    top: -6,
    left: 8,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 10,
    elevation: 6,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  youBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  userTasks: {
    color: '#757575',
    fontSize: 13,
    fontWeight: '500',
  },
  pointsBadge: {
    minWidth: 70,
  },
  topThreePointsBadge: {
    minWidth: 80,
  },
  pointsGradient: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  pointsNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#255938',
  },
  topThreePoints: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  pointsLabel: {
    fontSize: 11,
    color: '#255938',
    fontWeight: '600',
    marginTop: -2,
  },
  topThreePointsLabel: {
    color: '#FFFFFF',
    opacity: 0.9,
  },
  yourRankSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#C5D9D0',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginTop: 8,
  },
  rankIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  footerText: {
    color: '#255938',
    fontWeight: '700',
    fontSize: 16,
  },
  loadingContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#255938',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    color: '#255938',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#757575',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export const getTopThreeAvatarStyle = (borderColor) => ({
  borderColor,
  borderWidth: 3,
});

export default styles;
