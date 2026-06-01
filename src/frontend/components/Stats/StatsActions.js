import React from 'react';
import { ScrollView, View, Text } from 'react-native';
import styles from './Styles/StatsActionsStyles';

const MAX_VISIBLE_ROWS = 5;
const ACTION_ROW_HEIGHT = 56;
const ACTION_ROW_GAP = 8;

const StatsActions = ({ actions = [], viewMode = 'monthly' }) => {
  const visibleRows = Math.min(actions.length, MAX_VISIBLE_ROWS);
  const scrollHeight =
    visibleRows > 0
      ? (visibleRows * ACTION_ROW_HEIGHT) + ((visibleRows - 1) * ACTION_ROW_GAP)
      : 0;

  return (
    <View style={styles.container}>
      {actions.length === 0 ? (
        <Text style={styles.emptyText}>No actions recorded for this period.</Text>
      ) : (
        viewMode === 'total' ? (
          <View style={styles.allTimeBox}>
            <View style={styles.allTimeAccent} />
            <View style={styles.allTimeHeader}>
              <Text style={styles.allTimeTitle}>All-time actions</Text>
              <Text style={styles.allTimeBadge}>{actions.length} total</Text>
            </View>
            <ScrollView
              style={[styles.allTimeScroll, scrollHeight ? { height: scrollHeight } : null]}
              contentContainerStyle={styles.allTimeContent}
              showsVerticalScrollIndicator
              nestedScrollEnabled
            >
              {actions.map((a, i) => (
                <View key={i} style={[styles.actionCard, styles.actionCardCompact]}>
                  <View style={styles.actionHeader}>
                    <View style={[styles.iconContainer, styles.iconContainerCompact]}>
                      <Text style={styles.icon}>🌱</Text>
                    </View>
                    <View style={styles.actionInfo}>
                      <Text style={[styles.actionLabel, styles.actionLabelCompact]} numberOfLines={2}>
                        {a.label}
                      </Text>
                      <Text style={[styles.actionTimes, styles.actionTimesCompact]}>×{a.times} times</Text>
                    </View>
                    <View style={[styles.co2Container, styles.co2ContainerCompact]}>
                      <Text style={[styles.co2Value, styles.co2ValueCompact]}>{a.co2}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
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
                  </View>
                  <View style={styles.co2Container}>
                    <Text style={styles.co2Value}>{a.co2}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )
      )}
    </View>
  );
};

export default StatsActions;