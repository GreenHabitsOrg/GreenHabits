import { StyleSheet } from 'react-native';

// ─────────────────────────────────────────────────────────────
//  REDEEM BANNER  (shown on the Tasks page)
//  Design language: warm terracotta accent, frosted-glass card,
//  floating icon badge, premium CTA pill.
// ─────────────────────────────────────────────────────────────

const ACCENT  = '#B39283';          // terracotta
const ACCENT2 = '#8C6A57';          // dark terracotta (shadow)
const CREAM   = '#FFF9F4';          // near-white warm
const DARK    = '#2A1F1A';          // near-black for text
const MID     = '#7A5F52';          // muted terracotta for subtitle

const styles = StyleSheet.create({

  // ── Outer wrapper ──────────────────────────────────────────
  container: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },

  // ── Glass card ─────────────────────────────────────────────
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(255, 246, 236, 0.88)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(179, 146, 131, 0.30)',
    // Bold left inset stripe
    borderLeftWidth: 5,
    borderLeftColor: ACCENT,
    paddingVertical: 16,
    paddingRight: 16,
    paddingLeft: 14,
    overflow: 'hidden',
    // Layered shadow for depth
    shadowColor: ACCENT2,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 7,
  },

  // ── Icon bubble ────────────────────────────────────────────
  iconContainer: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: 'rgba(179, 146, 131, 0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(179, 146, 131, 0.40)',
    alignItems: 'center',
    justifyContent: 'center',
    // Inner glow
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  icon: {
    fontSize: 28,
  },

  // ── Text content ───────────────────────────────────────────
  content: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: DARK,
    letterSpacing: 0.05,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 11.5,
    color: MID,
    fontWeight: '500',
    lineHeight: 16,
  },

  // ── CTA button ─────────────────────────────────────────────
  button: {
    backgroundColor: ACCENT,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 62,
    // Deep layered shadow
    shadowColor: ACCENT2,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonText: {
    color: CREAM,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.9,
  },

});

export default styles;
