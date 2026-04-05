import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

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

const styles = StyleSheet.create({
  container: {
    marginTop: 0,
  },
  mainCard: {
    backgroundColor: '#E9DCC3',
    borderRadius: 24,
    padding: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  contentWrapper: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#C5D9D0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  icon: {
    fontSize: 40,
  },
  label: {
    fontSize: 13,
    color: '#6B8F76',
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  value: {
    fontSize: 56,
    fontWeight: '800',
    color: '#255938',
    marginRight: 8,
    letterSpacing: -1,
  },
  unit: {
    fontSize: 18,
    fontWeight: '700',
    color: '#B39283',
  },
  metricsContainer: {
    width: '100%',
    marginTop: 20,
    marginBottom: 16,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'rgba(197, 217, 208, 0.3)',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#255938',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: '#6B8F76',
    fontWeight: '600',
    textAlign: 'center',
  },
  metricDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(37, 89, 56, 0.2)',
    marginHorizontal: 8,
  },
  description: {
    fontSize: 15,
    color: '#6B8F76',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  encouragement: {
    fontSize: 13,
    color: '#255938',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '600',
    marginTop: 10,
    backgroundColor: 'rgba(197, 217, 208, 0.4)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
});

export default StatsSummary;