import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chev: {
    color: '#255938',
    fontWeight: '700',
    fontSize: 24,
    paddingHorizontal: 12,
  },
  pickers: {
    flexDirection: 'row',
    gap: 8,
  },
  picker: {
    backgroundColor: 'rgba(37, 89, 56, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  pickerText: {
    color: '#255938',
    fontWeight: '700',
    fontSize: 16,
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: 8,
    marginBottom: 8,
  },
  weekday: {
    width: 36,
    textAlign: 'center',
    color: '#B39283',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  calendarGrid: {
    marginTop: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 12,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dayCell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: {
    color: '#255938',
    fontSize: 14,
    fontWeight: '600',
  },
  selectedDayText: {
    color: '#fff',
  },
  selectedDay: {
    backgroundColor: '#255938',
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  markedDay: {
    backgroundColor: '#C5D9D0',
  },
  futureDay: {
    opacity: 0.3,
  },
  futureDayText: {
    color: '#999',
  },
});

export default styles;
