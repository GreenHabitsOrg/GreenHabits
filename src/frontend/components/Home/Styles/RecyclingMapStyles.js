import { StyleSheet } from 'react-native';

// ─── Design Tokens ──────────────────────────────────────────────────────────
const BRAND_GREEN       = '#1E7A4A';
const BRAND_GREEN_DARK  = '#155c37';
const BRAND_GREEN_DEEP  = '#0f3d25';
const SURFACE_CARD      = '#FFFFFF';
const SURFACE_MODAL     = '#F4F7F5';
const TEXT_PRIMARY      = '#0D1F16';
const TEXT_SECONDARY    = '#4B6B58';
const TEXT_MUTED        = '#8FA898';
const ACCENT_WARM       = '#E8F5EE';
const SHADOW_COLOR      = '#1a3d28';

const styles = StyleSheet.create({
  // ── Outer wrapper ──────────────────────────────────────────────────────────
  container: {
    paddingHorizontal: 16,
    marginBottom: 28,
  },

  // ── Preview card ──────────────────────────────────────────────────────────
  card: {
    backgroundColor: SURFACE_CARD,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: SHADOW_COLOR,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    // Subtle border for depth
    borderWidth: 1,
    borderColor: 'rgba(30, 122, 74, 0.08)',
  },

  // ── Card gradient header strip ─────────────────────────────────────────────
  cardGradientHeader: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },

  // ── Header row ────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  icon: {
    fontSize: 22,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.72)',
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  // ── Live badge ────────────────────────────────────────────────────────────
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#5EE89A',
  },
  liveText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  // ── Map preview ───────────────────────────────────────────────────────────
  mapPreview: {
    height: 220,
    backgroundColor: '#D8E8E0',
    position: 'relative',
  },
  webview: {
    flex: 1,
  },

  // ── Overlay / expand button ───────────────────────────────────────────────
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 14,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BRAND_GREEN,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 6,
    shadowColor: BRAND_GREEN_DEEP,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  expandIcon: {
    fontSize: 14,
  },
  expandText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // ── Card footer ───────────────────────────────────────────────────────────
  cardFooter: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(30, 122, 74, 0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: ACCENT_WARM,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  countDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: BRAND_GREEN,
  },
  countText: {
    fontSize: 12,
    color: BRAND_GREEN,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  footerArrow: {
    fontSize: 16,
    color: TEXT_MUTED,
  },

  // ── Status row ────────────────────────────────────────────────────────────
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 8,
    minHeight: 36,
  },
  noticeText: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    fontWeight: '600',
    backgroundColor: ACCENT_WARM,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    overflow: 'hidden',
    letterSpacing: 0.2,
  },
  errorText: {
    fontSize: 12,
    color: '#C0392B',
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },

  // ─────────────────────────────────────────────────────────────────────────
  // ── Full-screen Modal ─────────────────────────────────────────────────────
  // ─────────────────────────────────────────────────────────────────────────
  modalContainer: {
    flex: 1,
    backgroundColor: SURFACE_MODAL,
  },

  // ── Modal gradient header ─────────────────────────────────────────────────
  modalGradientHeader: {
    paddingBottom: 0,
  },
  modalHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 18,
  },
  modalTitleRow: {
    flex: 1,
  },
  modalLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.1,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 18,
  },

  // ── Filter bar ────────────────────────────────────────────────────────────
  modalFiltersContainer: {
    backgroundColor: SURFACE_MODAL,
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: 'stretch',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(30, 122, 74, 0.15)',
  },
  modalFilters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  filterChipActive: {
    opacity: 1,
    borderColor: 'rgba(0,0,0,0.18)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 3,
  },
  filterChipInactive: {
    opacity: 0.72,
  },
  filterChipEmoji: {
    fontSize: 13,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  filterTextDark: {
    color: '#1a1a1a',
  },

  // ── Full map ──────────────────────────────────────────────────────────────
  fullMapWrapper: {
    flex: 1,
    position: 'relative',
  },
  fullMap: {
    flex: 1,
  },
  resetButton: {
    position: 'absolute',
    left: 50,
    top: 11,
    backgroundColor: BRAND_GREEN,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 18,
    elevation: 6,
    zIndex: 6,
    shadowColor: BRAND_GREEN_DEEP,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});

export default styles;
