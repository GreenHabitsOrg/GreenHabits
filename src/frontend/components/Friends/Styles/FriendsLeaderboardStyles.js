import { StyleSheet } from 'react-native';
import { colors } from '../colors';

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.1)',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.darkgreen,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: colors.earth,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
  },
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  podiumItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  podiumCard: {
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 160,
  },
  podiumMedal: {
    fontSize: 40,
    marginBottom: 10,
  },
  podiumName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
    textAlign: 'center',
    width: '100%',
    flexShrink: 1,
  },
  podiumCo2: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  podiumMeta: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    textAlign: 'center',
  },
  yourPosition: {
    backgroundColor: colors.bigbox,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  positionText: {
    fontSize: 16,
    color: colors.darkgreen,
    fontWeight: '600',
    marginBottom: 4,
  },
  positionRank: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  positionSubtext: {
    fontSize: 12,
    color: colors.earth,
    fontWeight: '500',
  },
  emptyLeaderboard: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: colors.earth,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export const getPodiumItemOffsetStyle = (rank) => ({
  marginTop: rank === 0 ? 0 : rank === 1 ? 24 : 48,
});

export const getPodiumCardHeightStyle = (podiumHeight) => ({
  minHeight: podiumHeight,
});

export default styles;