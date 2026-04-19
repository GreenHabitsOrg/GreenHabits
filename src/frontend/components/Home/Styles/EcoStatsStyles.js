import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  header: {
    marginBottom: 12,
    marginTop: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#255938',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#6d4a3a',
    fontWeight: '600',
  },
  statsLayout: {
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },
  topLeftBox: {
    flex: 1,
  },
  topRightBox: {
    flex: 1,
  },
  bottomRow: {
    width: '100%',
  },
  statCard: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  statCardWide: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    minHeight: 100,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(37, 89, 56, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconText: {
    fontSize: 18,
  },
  iconCircleLarge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(37, 89, 56, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTextLarge: {
    fontSize: 26,
  },
  statValue: {
    fontSize: 36,
    fontWeight: '900',
    color: '#255938',
    marginBottom: 4,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 12,
    color: '#255938',
    fontWeight: '600',
    opacity: 0.7,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  wideContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  wideTextContainer: {
    flex: 1,
  },
  statValueLarge: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1b4332',
    marginBottom: 4,
    letterSpacing: -1,
  },
  statLabelLarge: {
    fontSize: 13,
    color: '#1b4332',
    fontWeight: '700',
    opacity: 0.8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default styles;
