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
              return (
                <TouchableOpacity 
                    key={i} 
                    style={[styles.dayCell, isSelected ? styles.selectedDay : null]} 
                    onPress={() => handleDayPress(d)}
                >
                  <Text style={[styles.dayText, isSelected ? { color: '#fff' } : null]}>
                    {d===0 ? '' : d}
                  </Text>
                  {marked && !isSelected ? <View style={styles.markDot} /> : null}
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
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  chev: { color: '#255938', fontWeight: '700', fontSize: 24, paddingHorizontal: 10 },
  pickers: { flexDirection: 'row' },
  picker: { backgroundColor: '#DDEEE1', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginHorizontal: 4 },
  pickerText: { color: '#255938', fontWeight: '600', fontSize: 16 },
  weekdaysRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, marginTop: 10, marginBottom: 5 },
  weekday: { width: 36, textAlign: 'center', color: '#6B8F76', fontSize: 13, fontWeight: 'bold' },
  calendarGrid: { marginTop: 5, backgroundColor: '#F5FFF5', borderRadius: 12, padding: 10 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  dayCell: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' }, // Round cells
  dayText: { color: '#255938', fontSize: 15 },
  selectedDay: { backgroundColor: '#255938' },
  markDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#B39283', position: 'absolute', bottom: 4 },
});

export default StatsCalendar;