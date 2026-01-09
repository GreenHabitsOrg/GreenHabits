import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import StatsCalendar from './StatsCalendar';
import StatsActions from './StatsActions';
import StatsSummary from './StatsSummary';
import NavBar from '../../page_assets/Common/NavBar'; 

const StatsPage = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [displayData, setDisplayData] = useState({
    actions: [],
    total: '0.00'
  });

  const monthlyActions = [
    { label: 'Using public transport', times: 4, co2: '6.00 kg CO₂' },
    { label: 'Composting food waste', times: 7, co2: '4.20 kg CO₂' },
    { label: 'Recycling plastic', times: 2, co2: '1.60 kg CO₂' },
    { label: 'Donating clothes', times: 4, co2: '12.00 kg CO₂' },
  ];
  const monthlyTotal = '34.63';

  const dailyActions = [
    { label: 'Walked to work', times: 1, co2: '0.50 kg CO₂' },
    { label: 'Recycled glass', times: 3, co2: '1.20 kg CO₂' },
  ];
  const dailyTotal = '1.70';

  useEffect(() => {
    if (selectedDate) {
      setDisplayData({ actions: dailyActions, total: dailyTotal });
    } else {
      setDisplayData({ actions: monthlyActions, total: monthlyTotal });
    }
  }, [selectedDate]);

  return (
    <>
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 110 }]}>

        <View style={styles.cardHeader}>
          <Text style={styles.header}>Your Stats</Text>
        </View>

        <View style={styles.cardCalendar}>
          <StatsCalendar
            initialMonth={new Date().getMonth()}
            initialYear={new Date().getFullYear()}
            selectedDate={selectedDate}
            onSelect={(d) => setSelectedDate(d)}
            markedDates={{ '2025-09-15': true, '2025-09-16': true }} 
          />
          {selectedDate ? (
            <Text style={styles.selectedLabel}>Stats for: {selectedDate.toDateString()}</Text>
          ) : (
            <Text style={styles.selectedLabel}>Monthly Overview</Text>
          )}
        </View>

        
        <View style={styles.bigCardContainer}>
          
            {/* Cardul mic 1: Lista */}
            <StatsActions actions={displayData.actions} />
            
            {/* Cardul mic 2: Totalul */}
            <StatsSummary total={displayData.total} />

        </View>

      </ScrollView>

      <NavBar />
    </>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 20, backgroundColor: '#F5EFE6' },
  
  cardHeader: {
    backgroundColor: '#E9F0E8',
    marginHorizontal: 16,
    borderRadius: 16,
    paddingVertical: 22,
    alignItems: 'center',
    marginBottom: 12,
  },
  
  cardCalendar: {
    backgroundColor: '#E9F0E8',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },

  // Acesta este "Cardul Mare" care le contine pe celelalte
  bigCardContainer: {
    backgroundColor: '#E9F0E8', // Culoarea de fundal a cardului mare
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16, // Padding interior ca sa nu fie lipite cardurile mici de margine
    marginBottom: 12,
  },

  header: { fontSize: 36, fontWeight: '800', color: '#B39283', marginBottom: 6, textAlign: 'center' },
  selectedLabel: { color: '#6B8F76', textAlign: 'center', marginTop: 8, marginBottom: 6, fontWeight: '600' },
});

export default StatsPage;