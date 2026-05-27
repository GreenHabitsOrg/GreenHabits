import React from 'react';
import { View, Text } from 'react-native';
import { useStatsContext } from '../../../context/StatsContext';
import styles from './Styles/TasksHeaderStyles';

export default function TasksHeader() {
  const { stats } = useStatsContext();
  const userPoints = stats?.availablePoints || 0;

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.titleWrapper}>
          <Text style={styles.headerTitle}>Complete your</Text>
          <Text style={styles.headerTitleAccent}>Daily Tasks</Text>
        </View>
        
        {/* Points Badge */}
        <View style={styles.pointsBadge}>
          <Text style={styles.pointsValue}>{userPoints}</Text>
          <Text style={styles.pointsLabel}>PTS</Text>
        </View>
      </View>

      <Text style={styles.subHeader}>
        Earn Eco Points by completing sustainable tasks
      </Text>
    </View>
  );
}
