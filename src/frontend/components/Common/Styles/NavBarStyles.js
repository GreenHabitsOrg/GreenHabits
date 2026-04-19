import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#E6F0EA',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 10,
    paddingHorizontal: 20,
    zIndex: 100,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 10,
  },
  icon: {
    flex: 1,
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconCircleActive: {
    backgroundColor: '#255938',
    borderRadius: 24,
    overflow: 'hidden',
  },
});

export const getContainerPaddingStyle = (bottomInset) => ({
  paddingBottom: bottomInset,
});

export default styles;