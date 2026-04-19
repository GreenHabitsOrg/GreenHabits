import React from 'react';
import { View, Text } from 'react-native';
import styles from './Styles/StatsSummaryStyles';

const StatsSummary = ({ total = '0.00', selectedDate = null, viewMode = 'monthly', totalTasks = 0, currentStreak = 0, longestStreak = 0 }) => {
  const totalValue = parseFloat(total);
  const showEncouragement = viewMode === 'daily' && totalValue > 0 && totalValue < 1;

  return (
    <View style={styles.container}>
      <View style={styles.mainCard}>
        <View style={styles.contentWrapper}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>♻️</Text>
          </View>
          
          <Text style={styles.label}>
            {viewMode === 'daily' ? "Today's CO₂ Saved" : 'Total CO₂ Saved'}
          </Text>
          
          <View style={styles.valueContainer}>
            <Text style={styles.value}>{total}</Text>
            <Text style={styles.unit}>kg CO₂</Text>
          </View>
          
          {/* Show additional metrics only when not viewing a specific day */}
          {viewMode !== 'daily' && (
            <View style={styles.metricsContainer}>
              <View style={styles.metricRow}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricIcon}>✅</Text>
                  <Text style={styles.metricValue}>{totalTasks}</Text>
                  <Text style={styles.metricLabel}>Total Tasks</Text>
                </View>
                
                <View style={styles.metricDivider} />
                
                <View style={styles.metricItem}>
                  <Text style={styles.metricIcon}>🔥</Text>
                  <Text style={styles.metricValue}>{currentStreak}</Text>
                  <Text style={styles.metricLabel}>Current Streak</Text>
                </View>
                
                <View style={styles.metricDivider} />
                
                <View style={styles.metricItem}>
                  <Text style={styles.metricIcon}>🏆</Text>
                  <Text style={styles.metricValue}>{longestStreak}</Text>
                  <Text style={styles.metricLabel}>Longest Streak</Text>
                </View>
              </View>
            </View>
          )}
          
          <Text style={styles.description}>
            {selectedDate 
              ? '🎉 Excellent work on this day!' 
              : viewMode === 'total'
              ? '💚 Your complete eco journey'
              : '💚 Every action makes a difference'}
          </Text>

          {showEncouragement && (
            <Text style={styles.encouragement}>
              🌱 Great start! Keep completing tasks to save more CO₂ today!
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

export default StatsSummary;