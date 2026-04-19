import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  scrollContentExtraBottom: {
    paddingBottom: 90,
  },
  bottomSpacer: {
    height: 80,
  },
  backgroundBlobTop: {
    position: 'absolute',
    top: -100,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#DDE6DE',
    opacity: 0.4,
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -80,
    left: -60,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#C5D9D0',
    opacity: 0.3,
  },
});

export default styles;
