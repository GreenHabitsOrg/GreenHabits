import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 20,
    backgroundColor: 'transparent',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  titleWrapper: {
    backgroundColor: 'transparent',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: '#255938',
    letterSpacing: 0.5,
  },
  headerTitleAccent: {
    fontSize: 32,
    fontWeight: '800',
    color: '#255938',
    letterSpacing: -0.5,
  },
  pointsBadge: {
    backgroundColor: '#255938',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  pointsValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F5EFE6',
  },
  pointsLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#F5EFE6',
    letterSpacing: 1,
    marginTop: -2,
  },
  subHeader: {
    fontSize: 14,
    color: '#5c7a65',
    fontWeight: '400',
    letterSpacing: 0.3,
  },
});

export default styles;
