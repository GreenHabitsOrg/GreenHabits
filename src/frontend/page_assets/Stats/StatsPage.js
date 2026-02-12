import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import StatsCalendar from './StatsCalendar';
import StatsActions from './StatsActions';
import StatsSummary from './StatsSummary';
import NavBar from '../../page_assets/Common/NavBar'; 
import { useStats } from './Hooks';

const StatsPage = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const { loading, actions, total, markedDates, error } = useStats(selectedDate);

  // Loading state
  if (loading) {
    return (
      <>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#255938" />
          <Text style={styles.loadingText}>Loading statistics...</Text>
        </View>
        <NavBar />
      </>
    );
  }

  // Error state
  if (error) {
    return (
      <>
        <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 110 }]}>
          <View style={styles.cardHeader}>
            <Text style={styles.header}>Your Stats</Text>
          </View>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorSubtext}>Please try again later</Text>
          </View>
        </ScrollView>
        <NavBar />
      </>
    );
  }

  const handleDateSelect = (date) => {
    // Toggle: dacă selectezi aceeași zi, revii la monthly
    if (selectedDate && selectedDate.toDateString() === date.toDateString()) {
      setSelectedDate(null);
    } else {
      setSelectedDate(date);
    }
  };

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
            onSelect={handleDateSelect}
            markedDates={markedDates}
          />
          {selectedDate ? (
            <Text style={styles.selectedLabel}>📅 Stats for: {selectedDate.toDateString()}</Text>
          ) : (
            <Text style={styles.selectedLabel}>📊 Monthly Overview</Text>
          )}
        </View>

        
        <View style={styles.bigCardContainer}>
          {actions.length > 0 ? (
            <>
              {/* Cardul mic 1: Lista */}
              <StatsActions actions={actions} />
              
              {/* Cardul mic 2: Totalul */}
              <StatsSummary total={total} />
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>🌱</Text>
              <Text style={styles.emptyTitle}>No activities yet</Text>
              <Text style={styles.emptySubtext}>
                {selectedDate 
                  ? 'No tasks completed on this day' 
                  : 'Complete tasks to see your stats here!'}
              </Text>
            </View>
          )}
        </View>

      </ScrollView>

      <NavBar />
    </>
  );
};

const styles = StyleSheet.create({
  container: { paddingVertical: 20, backgroundColor: '#F5EFE6' },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5EFE6',
    paddingVertical: 100,
  },
  
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#255938',
    fontWeight: '600',
  },
  
  errorContainer: {
    backgroundColor: '#E9F0E8',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 12,
  },
  
  errorText: {
    fontSize: 16,
    color: '#D32F2F',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  
  errorSubtext: {
    fontSize: 14,
    color: '#6B8F76',
    textAlign: 'center',
  },
  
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
  
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#255938',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B8F76',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});

export default StatsPage;