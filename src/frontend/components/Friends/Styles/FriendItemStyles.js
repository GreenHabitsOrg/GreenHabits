import { StyleSheet } from 'react-native';
import { colors } from '../colors';

const styles = StyleSheet.create({
  friendItem: {
    marginBottom: 12,
  },
  friendItemSurface: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.18)',
    shadowColor: colors.darkgreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 2,
    position: 'relative',
  },
  surfaceGlow: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(37, 89, 56, 0.2)',
  },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 89, 56, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  rankText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  avatarGradient: {
    borderRadius: 25,
    padding: 2,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  friendInfo: {
    flex: 1,
    minWidth: 0,
  },
  username: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.darkgreen,
    marginBottom: 6,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    rowGap: 2,
  },
  statsText: {
    fontSize: 12,
    color: colors.earth,
    fontWeight: '600',
  },
  statsDivider: {
    marginHorizontal: 4,
    color: colors.earth,
    fontSize: 12,
    fontWeight: '700',
  },
  co2Badge: {
    minWidth: 86,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: 'rgba(37, 89, 56, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.25)',
    alignItems: 'center',
    marginLeft: 8,
  },
  co2Value: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  co2Label: {
    fontSize: 10,
    color: colors.earth,
    fontWeight: '600',
    marginTop: -2,
  },
  chevron: {
    fontSize: 30,
    color: '#7A8B82',
    fontWeight: '500',
    marginLeft: 8,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    resizeMode: 'cover',
    marginRight: 12,
  },
});

export default styles;