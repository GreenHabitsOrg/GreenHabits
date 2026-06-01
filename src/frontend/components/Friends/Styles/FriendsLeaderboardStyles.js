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

  // ── Podium container (3 columns, aligned to bottom) ─────────
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  podiumItem: {
    flex: 1,
    marginHorizontal: 4,
  },

  // ── Individual podium card ───────────────────────────────────────────
  podiumCard: {
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    overflow: 'hidden',
    // Subtle shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 5,
  },

  // ── Card content ─────────────────────────────────────────────
  podiumMedal: {
    fontSize: 30,
    marginBottom: 6,
  },
  podiumName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    width: '100%',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    minFontScale: 0.7,
  },

  // Thin white separator line
  separator: {
    width: '80%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginVertical: 3,
  },

  // CO₂ value (large, emphasized)
  podiumCo2: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    width: '100%',
    minFontScale: 0.6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 8,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  podiumCo2Label: {
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },

  // Tasks / EcoPoints lines
  podiumMetaLine: {
    fontSize: 13,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginTop: 4,
    width: '100%',
    minFontScale: 0.6,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  podiumMetaSubLabel: {
    fontSize: 8,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  // ── Your position footer ─────────────────────────────────────
  yourPosition: {
    backgroundColor: colors.bigbox,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  positionText: {
    fontSize: 15,
    color: colors.darkgreen,
    fontWeight: '600',
    marginBottom: 3,
  },
  positionRank: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.darkgreen,
  },
  positionSubtext: {
    fontSize: 12,
    color: colors.earth,
    fontWeight: '500',
    textAlign: 'center',
  },

  // ── Empty state ──────────────────────────────────────────────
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

// Offset vertical: loc 1 = 0px, loc 2 = 30px, loc 3 = 60px
export const getPodiumItemOffsetStyle = (rank) => ({
  marginTop: rank === 0 ? 0 : rank === 1 ? 30 : 60,
});

// Înălțime card FIXĂ (nu minHeight!) - conținutul e clipat cu overflow:hidden
export const getPodiumCardHeightStyle = (podiumHeight) => ({
  height: podiumHeight,
});

export default styles;