import { StyleSheet } from "react-native";

// ─────────────────────────────────────────────────────────────
//  REDEEM PAGE  —  global layout + "Back to Tasks" banner
// ─────────────────────────────────────────────────────────────

const GREEN       = '#255938';
const GREEN_DARK  = '#1A3D2A';
const TERRA       = '#B39283';
const TERRA_DARK  = '#8C6A57';
const CREAM       = '#FFF9F4';
const BG          = '#F5EFE6';
const TEXT_DARK   = '#1A2F23';
const TEXT_MID    = '#7A6057';

const styles = StyleSheet.create({

  // ── Root layout ────────────────────────────────────────────
  container: {
    flex: 1,
    backgroundColor: BG,
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
  },

  // ── Background blobs ───────────────────────────────────────
  backgroundBlobTop: {
    position: 'absolute',
    top: -90,
    left: -90,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#C5D9D0',
    opacity: 0.55,
    transform: [{ scale: 1.2 }],
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -110,
    right: -60,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#E9DCC3',
    opacity: 0.55,
    transform: [{ scale: 1.2 }],
  },

  // ── Header ─────────────────────────────────────────────────
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '300',
    color: GREEN,
    letterSpacing: -0.3,
  },
  headerTitleAccent: {
    fontSize: 42,
    fontWeight: '900',
    color: GREEN,
    marginTop: -6,
    letterSpacing: -1,
    textShadowColor: 'rgba(37, 89, 56, 0.12)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  subHeader: {
    color: TERRA,
    paddingHorizontal: 24,
    marginBottom: 12,
    marginTop: 4,
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: 0.1,
  },

  // ── Points badge ───────────────────────────────────────────
  pointsBadge: {
    backgroundColor: GREEN,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GREEN_DARK,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 10,
    elevation: 6,
  },
  pointsValue: {
    color: '#EDF9F1',
    fontWeight: '900',
    fontSize: 20,
    letterSpacing: -0.5,
  },
  pointsLabel: {
    color: 'rgba(205, 235, 218, 0.85)',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginTop: 1,
  },

  // ── "Back to Tasks" banner ─────────────────────────────────
  backToTasksContainer: {
    paddingHorizontal: 20,
    paddingVertical: 4,
    marginBottom: 8,
  },
  backToTasksCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(255, 246, 236, 0.88)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(179, 146, 131, 0.30)',
    // Bold left inset stripe — mirrors RedeemButton
    borderLeftWidth: 5,
    borderLeftColor: TERRA,
    paddingVertical: 16,
    paddingRight: 16,
    paddingLeft: 14,
    overflow: 'hidden',
    shadowColor: TERRA_DARK,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 7,
  },
  // (kept for backward compat — no longer needed as a separate View)
  backToTasksCardAccentBar: {
    display: 'none',
    height: 0,
    width: 0,
  },
  backToTasksIconContainer: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: 'rgba(179, 146, 131, 0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(179, 146, 131, 0.40)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: TERRA,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  backToTasksIcon: {
    fontSize: 28,
  },
  backToTasksContent: {
    flex: 1,
    gap: 3,
  },
  backToTasksTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: TEXT_DARK,
    letterSpacing: 0.05,
    lineHeight: 20,
  },
  backToTasksSubtitle: {
    fontSize: 11.5,
    color: TEXT_MID,
    fontWeight: '500',
    lineHeight: 16,
  },
  backToTasksButton: {
    backgroundColor: TERRA,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 62,
    shadowColor: TERRA_DARK,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  backToTasksButtonText: {
    color: CREAM,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.9,
  },

  // ── Filter controls area ───────────────────────────────────
  filterControlsContainer: {
    zIndex: 10,
    paddingHorizontal: 20,
    marginBottom: 10,
  },

  // ── Reward list ────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
    paddingTop: 6,
  },
  rewardCardContainer: {
    marginBottom: 0,
  },

  // ── Empty state ────────────────────────────────────────────
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyStateText: {
    color: GREEN,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyStateSubText: {
    color: TERRA,
    textAlign: 'center',
    lineHeight: 22,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default styles;
