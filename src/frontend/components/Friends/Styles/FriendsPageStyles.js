import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
    position: 'relative',
  },
  safeArea: {
    flex: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#255938',
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  scrollContentExtraBottom: {
    paddingBottom: 100,
  },
  backgroundBlobTop: {
    position: 'absolute',
    top: -100,
    right: -60,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#C5D9D0',
    opacity: 0.5,
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -80,
    left: -40,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#DDE6DE',
    opacity: 0.4,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#255938',
    letterSpacing: -0.5,
  },
  headerTitleAccent: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2d7a52',
    letterSpacing: -0.5,
    marginTop: -8,
  },
  friendCountBadge: {
    backgroundColor: 'rgba(45, 122, 82, 0.15)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2d7a52',
  },
  friendCountValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#255938',
  },
  friendCountLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2d7a52',
    marginTop: -2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  subHeader: {
    fontSize: 15,
    color: '#7A8B82',
    marginBottom: 24,
    fontWeight: '500',
    lineHeight: 22,
  },
});

export default styles;