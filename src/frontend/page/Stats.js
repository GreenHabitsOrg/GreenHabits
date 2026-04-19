import React, { useState } from 'react';
import { ScrollView, View, Text, ActivityIndicator, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StatsCalendar from '../components/Stats/StatsCalendar';
import StatsActions from '../components/Stats/StatsActions';
import StatsSummary from '../components/Stats/StatsSummary';
import { useStats } from '../components/Stats/Hooks';
import styles from '../components/Stats/Styles/StatsPageStyles';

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
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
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
      
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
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
      </SafeAreaView>
    </View>
  );
}
