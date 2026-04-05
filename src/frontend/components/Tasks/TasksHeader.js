import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { auth } from '../../../firebase_config/firebase';
import { userService } from '../../../api/User/userService';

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

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 20,
    backgroundColor: 'transparent',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  titleWrapper: {
    backgroundColor: 'transparent',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: '#255938',
    letterSpacing: 0.5,
  },
  headerTitleAccent: {
    fontSize: 32,
    fontWeight: '800',
    color: '#255938',
    letterSpacing: -0.5,
  },
  pointsBadge: {
    backgroundColor: '#255938',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#255938',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  pointsValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F5EFE6',
  },
  pointsLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#F5EFE6',
    letterSpacing: 1,
    marginTop: -2,
  },
  subHeader: {
    fontSize: 14,
    color: '#5c7a65',
    fontWeight: '400',
    letterSpacing: 0.3,
  },
});
