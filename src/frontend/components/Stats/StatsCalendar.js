import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import styles from './Styles/StatsCalendarStyles';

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
    if (selectedDateProp instanceof Date && !Number.isNaN(selectedDateProp.getTime())) {
      setSelectedDate(selectedDateProp);
      setYear(selectedDateProp.getFullYear());
      setMonth(selectedDateProp.getMonth());
      return;
    }

    setSelectedDate(null);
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
                    isSelected && styles.selectedDayText,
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

export default StatsCalendar;