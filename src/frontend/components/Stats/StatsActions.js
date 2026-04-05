import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const StatsActions = ({ actions = [], viewMode = 'monthly' }) => {
  return (
    <View style={styles.container}>
      {actions.length === 0 ? (
        <Text style={styles.emptyText}>No actions recorded for this period.</Text>
      ) : (
        <View style={styles.actionsGrid}>
          {actions.map((a, i) => (
            <View key={i} style={styles.actionCard}>
              <View style={styles.actionHeader}>
                <View style={styles.iconContainer}>
                  <Text style={styles.icon}>🌱</Text>
                </View>
                <View style={styles.actionInfo}>
                  <Text style={styles.actionLabel} numberOfLines={2}>
                    {a.label}
                  </Text>
                  {/* Show times count only in total view */}
                  {viewMode === 'total' && (
                    <Text style={styles.actionTimes}>×{a.times} times</Text>
                  )}
                </View>
                <View style={styles.co2Container}>
                  <Text style={styles.co2Value}>{a.co2}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,
  },
  emptyText: {
    color: '#6B8F76',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
  actionsGrid: {
    gap: 8,
  },
  actionCard: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 12,
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(37, 89, 56, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  icon: {
    fontSize: 16,
  },
  actionInfo: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#255938',
    marginBottom: 2,
  },
  actionTimes: {
    fontSize: 11,
    color: '#6B8F76',
    fontWeight: '500',
  },
  co2Container: {
    backgroundColor: 'rgba(179, 146, 131, 0.15)',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  co2Value: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B39283',
  },
});

export default StatsActions;