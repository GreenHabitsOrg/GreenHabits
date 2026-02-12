import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const WEEKDAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

function buildMonthMatrix(year, month) {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay(); 
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weeks = [];
  let week = new Array(7).fill(0);
  let day = 1;

  for (let i = startWeekday; i < 7; i++) {
    week[i] = day++;
  }
  weeks.push(week);

  while (day <= daysInMonth) {
    week = new Array(7).fill(0);
    for (let i = 0; i < 7 && day <= daysInMonth; i++) {
      week[i] = day++;
    }
    weeks.push(week);
  }

  return weeks;
}

const StatsCalendar = ({
  initialYear = new Date().getFullYear(),
  initialMonth = new Date().getMonth(),
  selectedDate: selectedDateProp,
  onSelect = () => {},
  markedDates = {},
}) => {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [matrix, setMatrix] = useState([]);
  const [selectedDate, setSelectedDate] = useState(selectedDateProp || null);

  useEffect(() => {
    setMatrix(buildMonthMatrix(year, month));
  }, [year, month]);

  useEffect(() => {
    setSelectedDate(selectedDateProp || null);
  }, [selectedDateProp]);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  };

  const handleDayPress = (d) => {
    if (!d) return;
    const date = new Date(year, month, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Don't allow selecting future dates
    if (date > today) return;
    
    // Daca apesi din nou pe data selectata, o deselectezi
    if (selectedDate && date.getTime() === selectedDate.getTime()) {
        setSelectedDate(null);
        onSelect(null);
    } else {
        setSelectedDate(date);
        onSelect(date);
    }
  };

  const monthLabel = new Date(year, month).toLocaleString('default', { month: 'short' });

  const formatKey = (y, m, d) => {
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  };

  return (
    <View>
      <View style={styles.calendarHeader}>
        <TouchableOpacity onPress={prevMonth}><Text style={styles.chev}>&lt;</Text></TouchableOpacity>
        <View style={styles.pickers}>
          <View style={styles.picker}><Text style={styles.pickerText}>{monthLabel}</Text></View>
          <View style={styles.picker}><Text style={styles.pickerText}>{year}</Text></View>
        </View>
        <TouchableOpacity onPress={nextMonth}><Text style={styles.chev}>&gt;</Text></TouchableOpacity>
      </View>

      <View style={styles.weekdaysRow}>
        {WEEKDAYS.map((d,i)=> (
          <Text key={i} style={styles.weekday}>{d}</Text>
        ))}
      </View>

      <View style={styles.calendarGrid}>
        {matrix.map((week, wi)=> (
          <View key={wi} style={styles.weekRow}>
            {week.map((d, i)=> {
              const key = d ? formatKey(year, month, d) : null;
              const marked = key && markedDates[key];
              const isSelected = selectedDate && d && 
                                 selectedDate.getFullYear() === year && 
                                 selectedDate.getMonth() === month && 
                                 selectedDate.getDate() === d;
              
              // Check if date is in the future
              const date = d ? new Date(year, month, d) : null;
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const isFuture = date && date > today;
              
              return (
                <TouchableOpacity 
                    key={i} 
                    style={[
                      styles.dayCell, 
                      isSelected && styles.selectedDay,
                      marked && !isSelected && styles.markedDay,
                      isFuture && styles.futureDay
                    ]} 
                    onPress={() => handleDayPress(d)}
                    disabled={isFuture}
                >
                  <Text style={[
                    styles.dayText, 
                    isSelected && { color: '#fff' },
                    isFuture && styles.futureDayText
                  ]}>
                    {d===0 ? '' : d}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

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

export default StatsCalendar;