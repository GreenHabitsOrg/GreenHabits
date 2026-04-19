import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
  },
  headerContainer: {
    backgroundColor: '#255938',
    paddingBottom: 30,
    position: 'relative',
    overflow: 'visible',
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingVertical: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoSection: {
    flex: 0.4,
    marginTop: -24,
  },
  logo: {
    height: 138,
    width: 198,
  },
  textSection: {
    flex: 0.6,
    paddingLeft: 20,
    alignItems: 'flex-end',
    marginTop: -24,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#C5D9D0',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F5EFE6',
    lineHeight: 22,
    marginTop: 2,
  },
  headerAccent: {
    fontSize: 16,
    fontWeight: '700',
    color: '#e9dcc3',
    marginTop: 4,
  },
  decorativeElements: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    zIndex: 1,
  },
  circle1: {
    position: 'absolute',
    top: -30,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(197, 217, 208, 0.08)',
  },
  circle2: {
    position: 'absolute',
    bottom: -20,
    left: -30,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(233, 220, 195, 0.1)',
  },
  waveTransition: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 2,
  },
  wave1: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: '#F5EFE6',
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
  },
  wave2: {
    position: 'absolute',
    bottom: 15,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: 'rgba(197, 217, 208, 0.3)',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
  },
  scrollView: {
    marginTop: -30,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 24,
  },
  scrollContentWithBottomPadding: {
    paddingBottom: 100,
  },
});

export default styles;
