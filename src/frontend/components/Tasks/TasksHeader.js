import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { auth } from '../../../firebase_config/firebase';
import { userService } from '../../../api/User/userService';
import styles from './Styles/TasksHeaderStyles';

export default function TasksHeader() {
  const [userPoints, setUserPoints] = useState(0);

  useEffect(() => {
    async function fetchPoints() {
      const user = auth.currentUser;
      if (user) {
        try {
          const points = await userService.getUserPoints(user.uid);
          setUserPoints(points);
        } catch (error) {
          console.error('Error fetching points:', error);
        }
      }
    }
    fetchPoints();
  }, []);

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
