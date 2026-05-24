import { StyleSheet } from "react-native";

// ─────────────────────────────────────────────────────────────
//  REWARD CARD  (shown on the Redeem page)
//  Design language: forest green accent, frosted glass,
//  strong left stripe, premium button system.
// ─────────────────────────────────────────────────────────────

const GREEN       = '#255938';
const GREEN_DARK  = '#1A3D2A';
const GREEN_LIGHT = 'rgba(37, 89, 56, 0.10)';
const TERRA       = '#B39283';
const TERRA_DARK  = '#8C6A57';
const CREAM       = '#F5FBF7';
const OFF_WHITE   = '#FFF9F4';
const TEXT_DARK   = '#1A3222';
const TEXT_MID    = '#4E6A58';
const TEXT_MUTED  = '#7A9282';

const styles = StyleSheet.create({

  // ── Card shell ─────────────────────────────────────────────
  cardContainer: {
    borderRadius: 24,
    marginBottom: 18,
    overflow: 'hidden',
    // Outer shadow
    shadowColor: GREEN_DARK,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.13,
    shadowRadius: 22,
    elevation: 8,
  },
  card: {
    backgroundColor: 'rgba(245, 251, 247, 0.96)',
    // Left accent stripe — green when available, terracotta when locked
    borderLeftWidth: 5,
    borderLeftColor: GREEN,
    borderWidth: 1,
    borderColor: 'rgba(197, 217, 208, 0.70)',
    padding: 20,
  },
  cardDisabled: {
    opacity: 0.65,
    borderLeftColor: TERRA,
  },

  // ── Favourite button ───────────────────────────────────────
  favoriteButton: {
    position: 'absolute',
    right: 14,
    top: 14,
    zIndex: 10,
    padding: 7,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.70)',
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.10)',
  },
  favoriteIcon: {
    fontSize: 18,
  },
  favoriteIconActive: {
    color: TERRA,
  },
  favoriteIconInactive: {
    color: 'rgba(37, 89, 56, 0.20)',
  },

  // ── Title row ──────────────────────────────────────────────
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingRight: 38,
    marginBottom: 10,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: GREEN_LIGHT,
    borderWidth: 1.5,
    borderColor: 'rgba(37, 89, 56, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  iconText: {
    fontSize: 26,
  },
  rewardName: {
    fontSize: 17,
    fontWeight: '800',
    color: TEXT_DARK,
    flexShrink: 1,
    letterSpacing: 0.05,
    lineHeight: 22,
  },

  // ── Description ────────────────────────────────────────────
  description: {
    fontSize: 13,
    marginBottom: 16,
    lineHeight: 19,
    color: TEXT_MID,
    fontWeight: '500',
  },

  // ── Progress bar ───────────────────────────────────────────
  progressTrack: {
    height: 5,
    width: '100%',
    backgroundColor: 'rgba(197, 217, 208, 0.55)',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 18,
  },
  progressFillBase: {
    height: '100%',
    borderRadius: 999,
  },
  progressFillOpacity: {
    opacity: 1,
  },
  progressFillRedeemable: {
    backgroundColor: GREEN,
  },
  progressFillLocked: {
    backgroundColor: TERRA,
  },

  // ── Footer row ─────────────────────────────────────────────
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // ── Cost display ───────────────────────────────────────────
  costLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: TEXT_MUTED,
    marginBottom: 2,
  },
  costValue: {
    fontWeight: '800',
    fontSize: 22,
    color: TEXT_DARK,
    lineHeight: 26,
  },
  costUnit: {
    fontSize: 13,
    fontWeight: '500',
    color: TEXT_MID,
  },

  // ── Buttons row ────────────────────────────────────────────
  buttonsRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },

  // ── Redeem button ──────────────────────────────────────────
  redeemButton: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  redeemButtonEnabled: {
    backgroundColor: GREEN,
    shadowColor: GREEN_DARK,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.38,
    shadowRadius: 12,
    elevation: 7,
  },
  redeemButtonDisabled: {
    backgroundColor: 'rgba(197, 217, 208, 0.50)',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonTextBase: {
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.7,
  },
  redeemButtonTextEnabled: {
    color: '#EDF9F1',
  },
  redeemButtonTextDisabled: {
    color: TEXT_MID,
  },

  // ── Gift button ────────────────────────────────────────────
  giftButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    backgroundColor: 'transparent',
  },
  giftButtonEnabled: {
    borderColor: TERRA,
  },
  giftButtonDisabled: {
    borderColor: 'rgba(197, 217, 208, 0.65)',
  },
  giftButtonTextEnabled: {
    color: TERRA_DARK,
  },
  giftButtonTextDisabled: {
    color: '#9ca3af',
  },
});

export default styles;
