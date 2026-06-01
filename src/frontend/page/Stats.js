import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, ScrollView, View, Text, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StatsCalendar from '../components/Stats/StatsCalendar';
import StatsActions from '../components/Stats/StatsActions';
import StatsSummary from '../components/Stats/StatsSummary';
import { useStats } from '../components/Stats/Hooks';
import styles from '../components/Stats/Styles/StatsPageStyles';

const LOADING_LOGO_SOURCE = require('../../../assets/icon.png');
const LOADER_SPIN_MS = 1200;
const LOADER_PULSE_MS = 1400;

const StatsLoadingOverlay = ({
  kicker = 'Stats download',
  title = 'Downloading your stats',
  subtitle = 'Syncing your latest eco activity...',
}) => {
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: LOADER_SPIN_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: LOADER_PULSE_MS / 2,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: LOADER_PULSE_MS / 2,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    spinLoop.start();
    pulseLoop.start();

    return () => {
      spinLoop.stop();
      pulseLoop.stop();
    };
  }, [pulseAnim, spinAnim]);

  const loaderSpin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const loaderPulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.15],
  });
  const loaderPulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.75],
  });

  return (
    <View style={styles.loadingOverlay}>
      <View style={styles.loadingCard}>
        <View style={styles.loadingHeader}>
          <Animated.View
            style={[
              styles.loadingPulse,
              {
                opacity: loaderPulseOpacity,
                transform: [{ scale: loaderPulseScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.loadingRing,
              {
                transform: [{ rotate: loaderSpin }],
              },
            ]}
          />
          <View style={styles.loadingLogoShell}>
            <Image source={LOADING_LOGO_SOURCE} style={styles.loadingLogo} resizeMode="cover" />
          </View>
        </View>
        <Text style={styles.loadingKicker}>{kicker}</Text>
        <Text style={styles.loadingTitle}>{title}</Text>
        <Text style={styles.loadingSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
};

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
        <View style={styles.backgroundBlobTop} />
        <View style={styles.backgroundBlobBottom} />
        <StatsLoadingOverlay />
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
