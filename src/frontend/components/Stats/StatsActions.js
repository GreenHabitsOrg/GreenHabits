import React from 'react';
import { View, Text } from 'react-native';
import styles from './Styles/StatsActionsStyles';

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

export default StatsActions;