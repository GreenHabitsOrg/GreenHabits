import { StyleSheet } from 'react-native';

// ─────────────────────────────────────────────────────────────
//  TASK CARD  —  core card on the Tasks page
//  Design language: clean forest green system, strong depth,
//  premium metric tiles, assertive action buttons.
// ─────────────────────────────────────────────────────────────

const GREEN       = '#255938';
const GREEN_DARK  = '#1A3D2A';
const GREEN_DEEP  = '#0D2B1E';
const GREEN_SOFT  = 'rgba(37, 89, 56, 0.09)';
const GREEN_RING  = 'rgba(37, 89, 56, 0.18)';
const TERRA       = '#B39283';
const TERRA_DARK  = '#8C6A57';
const TEXT_H      = '#0F2819';    // headline
const TEXT_BODY   = '#3B5244';    // body copy
const TEXT_MUTED  = '#6A7C70';   // captions / labels
const CARD_BG     = '#F6FAF7';   // near-white with a green tint
const ERROR       = '#9B3A2F';

const styles = StyleSheet.create({

  // ── Card shell ─────────────────────────────────────────────
  card: {
    position: 'relative',
    backgroundColor: CARD_BG,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: GREEN_RING,
    // Strong left stripe — the brand signature
    borderLeftWidth: 5,
    borderLeftColor: GREEN,
    padding: 18,
    marginBottom: 16,
    overflow: 'hidden',
    // Layered shadow
    shadowColor: GREEN_DEEP,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.13,
    shadowRadius: 20,
    elevation: 7,
  },

  // Soft ambient glow in top-right corner
  cardGlow: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(197, 217, 208, 0.45)',
  },

  // ── Header row ─────────────────────────────────────────────
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 12,
  },
  titleGroup: {
    flex: 1,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: TEXT_H,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  category: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_MUTED,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginTop: 4,
  },

  // ── Reward pill ────────────────────────────────────────────
  rewardPill: {
    backgroundColor: GREEN,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'flex-end',
    shadowColor: GREEN_DARK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 8,
    elevation: 4,
  },
  rewardPillLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(205, 235, 218, 0.85)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  rewardPillValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#EDF9F1',
    marginTop: 2,
    letterSpacing: -0.3,
  },

  // ── Description ────────────────────────────────────────────
  description: {
    fontSize: 13.5,
    color: TEXT_BODY,
    lineHeight: 20,
    marginBottom: 12,
    fontWeight: '500',
  },

  // ── CO₂ meta pill ──────────────────────────────────────────
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GREEN_SOFT,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: GREEN_RING,
  },
  metaDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GREEN,
    marginRight: 7,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    color: GREEN,
  },

  // ── Study / science-backed section ────────────────────────
  studySection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(37, 89, 56, 0.06)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(37, 89, 56, 0.14)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 10,
  },
  studyIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 89, 56, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  studyContent: {
    flex: 1,
    justifyContent: 'center',
  },
  studyLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: TEXT_MUTED,
    textTransform: 'uppercase',
    letterSpacing: 1.1,
    marginBottom: 2,
  },
  studyText: {
    fontSize: 12,
    fontWeight: '500',
    color: TEXT_BODY,
    lineHeight: 17,
  },
  studyHighlight: {
    fontWeight: '700',
    color: GREEN,
  },

  // ── Motion metrics grid ────────────────────────────────────
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  metricCard: {
    width: '48%',
    backgroundColor: GREEN_SOFT,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: GREEN_RING,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: TEXT_MUTED,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 17,
    fontWeight: '800',
    color: TEXT_H,
    letterSpacing: -0.3,
  },

  // ── Validation status text ─────────────────────────────────
  validationStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: TEXT_BODY,
    marginBottom: 12,
  },
  validationStatusTextError: {
    fontSize: 12,
    fontWeight: '600',
    color: ERROR,
    marginBottom: 12,
  },

  // ── Footer row ─────────────────────────────────────────────
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },

  // Details ghost button
  detailsButton: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: GREEN_RING,
    backgroundColor: 'transparent',
  },
  detailsButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: GREEN,
    letterSpacing: 0.3,
  },

  // Primary action button
  primaryButton: {
    backgroundColor: GREEN,
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 130,
    shadowColor: GREEN_DARK,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 6,
  },
  primaryButtonText: {
    color: '#EDF9F1',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  primaryButtonDisabled: {
    opacity: 0.55,
    shadowOpacity: 0,
    elevation: 0,
  },

  // Stop / active variant (terracotta)
  stopButton: {
    backgroundColor: TERRA,
    shadowColor: TERRA_DARK,
  },

  // Footer variant for simple tasks (Done button only — no Details sibling)
  footerCentered: {
    justifyContent: 'flex-end',
  },

  // Simple task Done button — stretches to fill available space
  simpleTaskButton: {
    flex: 1,
    alignSelf: 'stretch',
  },

  // ── Loading overlay (modal) ────────────────────────────────
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 30, 20, 0.40)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: CARD_BG,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: GREEN_RING,
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: GREEN_DEEP,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 10,
  },
  loadingHeader: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  loadingPulse: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(37, 89, 56, 0.14)',
  },
  loadingRing: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2.5,
    borderColor: 'rgba(37, 89, 56, 0.15)',
    borderTopColor: GREEN,
  },
  loadingLogoShell: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: GREEN,
    backgroundColor: CARD_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingLogo: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: TEXT_H,
    marginBottom: 6,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  loadingKicker: {
    fontSize: 10,
    fontWeight: '700',
    color: TEXT_MUTED,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 6,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: TEXT_BODY,
    textAlign: 'center',
    lineHeight: 19,
  },

  // ── Success modal ──────────────────────────────────────────
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.38)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  successModalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: CARD_BG,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: GREEN_RING,
    // Bold left stripe
    borderLeftWidth: 5,
    borderLeftColor: GREEN,
    paddingVertical: 26,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: GREEN_DEEP,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.20,
    shadowRadius: 22,
    elevation: 10,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: TEXT_H,
    marginBottom: 14,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  successPrimaryValue: {
    fontSize: 30,
    fontWeight: '900',
    color: GREEN,
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  successSecondaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: TEXT_BODY,
    marginBottom: 4,
    textAlign: 'center',
    lineHeight: 20,
  },
  successActionButton: {
    marginTop: 18,
    backgroundColor: GREEN,
    paddingVertical: 13,
    paddingHorizontal: 28,
    borderRadius: 16,
    shadowColor: GREEN_DARK,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  successActionText: {
    color: '#EDF9F1',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});

export default styles;
