import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, ActivityIndicator, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StatsCalendar from '../page_assets/Stats/StatsCalendar';
import StatsActions from '../page_assets/Stats/StatsActions';
import StatsSummary from '../page_assets/Stats/StatsSummary';
import NavBar from '../page_assets/Common/NavBar'; 
import { useStats } from '../page_assets/Stats/Hooks';

export default function Stats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMode, setViewMode] = useState('daily'); // Start with daily view showing today
  const { loading, actions, total, markedDates, error, totalTasks, currentStreak, longestStreak } = useStats(selectedDate, viewMode);

  // Loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#255938" />
          <Text style={styles.loadingText}>Loading statistics...</Text>
        </View>
        <NavBar />
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />
        <View style={styles.backgroundBlobTop} />
        <View style={styles.backgroundBlobBottom} />
        <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
          <View style={styles.headerContainer}>
            <View>
              <Text style={styles.headerTitle}>Your</Text>
              <Text style={styles.headerTitleAccent}>Statistics</Text>
            </View>
          </View>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>❌ {error}</Text>
            <Text style={styles.errorSubtext}>Please try again later</Text>
          </View>
          <NavBar />
        </SafeAreaView>
      </View>
    );
  }

  const handleDateSelect = (date) => {
    // Toggle: dacă selectezi aceeași zi, revii la monthly
    if (selectedDate && selectedDate.toDateString() === date.toDateString()) {
      setSelectedDate(null);
      setViewMode('monthly');
    } else {
      setSelectedDate(date);
      setViewMode('daily');
    }
  };

  const toggleTotalView = () => {
    if (viewMode === 'total') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      setViewMode('daily');
      setSelectedDate(today);
    } else {
      setViewMode('total');
      setSelectedDate(null);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />
      
      {/* Decorative Blobs */}
      <View style={styles.backgroundBlobTop} />
      <View style={styles.backgroundBlobBottom} />
      
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {/* Header Section */}
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.headerTitle}>Your</Text>
            <Text style={styles.headerTitleAccent}>Statistics</Text>
          </View>
        </View>
        
        <Text style={styles.subHeader}>
          {viewMode === 'total' ? '🌍 All-time statistics' : 
           selectedDate ? `📅 ${selectedDate.toDateString()}` : 
           '📊 Track your environmental impact'}
        </Text>
        
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Calendar Section - Hide in total view */}
          {viewMode !== 'total' && (
            <View style={styles.calendarCard}>
              <StatsCalendar
                initialMonth={new Date().getMonth()}
                initialYear={new Date().getFullYear()}
                selectedDate={selectedDate}
                onSelect={handleDateSelect}
                markedDates={markedDates}
              />
            </View>
          )}
          
          {/* Toggle Button - Below calendar or subheader */}
          <TouchableOpacity 
            style={styles.toggleButton}
            onPress={toggleTotalView}
          >
            <Text style={styles.toggleButtonText}>
              {viewMode === 'total' ? '📅 Back to Calendar' : '🌍 View All-Time Stats'}
            </Text>
          </TouchableOpacity>

          {/* Stats Content */}
          {actions.length > 0 ? (
            <View style={styles.statsContainer}>
              {/* Actions List */}
              <View style={styles.transparentCard}>
                <StatsActions actions={actions} viewMode={viewMode} />
              </View>
              
              {/* Summary Card */}
              <View style={styles.transparentCard}>
                <StatsSummary 
                  total={total} 
                  selectedDate={selectedDate}
                  viewMode={viewMode}
                  totalTasks={totalTasks}
                  currentStreak={currentStreak}
                  longestStreak={longestStreak}
                />
              </View>
            </View>
          ) : (
            <View style={styles.emptyStateCard}>
              <Text style={styles.emptyText}>🌱</Text>
              <Text style={styles.emptyTitle}>No activities yet</Text>
              <Text style={styles.emptySubtext}>
                {selectedDate 
                  ? 'No tasks completed on this day' 
                  : 'Complete tasks to see your stats here!'}
              </Text>
            </View>
          )}
        </ScrollView>
        
        <NavBar />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5EFE6',
    position: 'relative',
  },
  backgroundBlobTop: {
    position: 'absolute',
    top: -80,
    left: -80,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: '#C5D9D0',
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -100,
    right: -50,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: '#E9DCC3',
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
  },
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '300',
    color: '#255938',
  },
  headerTitleAccent: {
    fontSize: 40,
    fontWeight: '800',
    color: '#255938',
    marginTop: -5,
    textShadowColor: 'rgba(37, 89, 56, 0.1)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  subHeader: {
    color: '#B39283',
    paddingHorizontal: 24,
    marginBottom: 20,
    marginTop: 5,
    fontSize: 14,
    fontWeight: '600',
  },
  toggleButton: {
    backgroundColor: '#255938',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  toggleButtonText: {
    color: '#F5EFE6',
    fontWeight: '700',
    fontSize: 15,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 5,
    paddingBottom: 100,
  },
  calendarCard: {
    backgroundColor: '#E9F0E8',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statsContainer: {
    gap: 20,
  },
  transparentCard: {
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#255938',
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: 'transparent',
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginTop: 20,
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
  emptyStateCard: {
    backgroundColor: 'transparent',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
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
    paddingHorizontal: 16,
  },
});
