import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#e9dcc3',
    borderRadius: 20,
    padding: 24,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#C5D9D0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 20,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#255938',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#b39283',
    fontWeight: '600',
  },
  mapPreview: {
    height: 340,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#DDE6DE',
  },
  webview: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(245, 239, 230, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#255938',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  expandIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  expandText: {
    color: '#F5EFE6',
    fontSize: 14,
    fontWeight: '700',
  },
  locationCount: {
    marginTop: 12,
    alignItems: 'center',
  },
  countText: {
    fontSize: 13,
    color: '#255938',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#255938',
    paddingTop: 50,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F5EFE6',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(245, 239, 230, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#F5EFE6',
    fontSize: 18,
    fontWeight: '700',
  },
  fullMap: {
    flex: 1,
  },
});

export default styles;
