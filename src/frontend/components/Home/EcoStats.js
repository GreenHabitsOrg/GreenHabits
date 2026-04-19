import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthContext } from '../../../context/AuthContext';
import { userService } from '../../../api/User/userService';
import styles from './Styles/EcoStatsStyles';

const EcoStats = () => {
  const navigation = useNavigation();
  const { user } = useAuthContext();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const STATS_PAGE_INDEX = 3;

  useEffect(() => {
    const fetchUserStats = async () => {
      if (user?.uid) {
        try {
          const userProfile = await userService.getUserProfile(user.uid);
          if (userProfile?.stats) {
            setStats(userProfile.stats);
          }
        } catch (error) {
          console.error('Error fetching user stats:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchUserStats();
  }, [user]);

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num?.toString() || '0';
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#255938" />
      </View>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={() => navigation.navigate('Main', { targetPage: STATS_PAGE_INDEX })}
      activeOpacity={1}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Your Impact Stats</Text>
        <Text style={styles.subtitle}>Tap to see details →</Text>
      </View>

      <View style={styles.statsLayout}>
        {/* Top Row: Points and Tasks */}
        <View style={styles.topRow}>
          {/* Eco Points - Top Left */}
          <View style={styles.topLeftBox}>
            <LinearGradient
              colors={['#e9dcc3', '#ceb7a3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCard}
            >
              <View style={styles.iconCircle}>
                <Text style={styles.iconText}>⭐</Text>
              </View>
              <Text style={styles.statValue}>{formatNumber(stats?.availablePoints || 0)}</Text>
              <Text style={styles.statLabel}>Eco Points</Text>
            </LinearGradient>
          </View>

          {/* Tasks Completed - Top Right */}
          <View style={styles.topRightBox}>
            <LinearGradient
              colors={['#ceb7a3', '#b39283']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCard}
            >
              <View style={styles.iconCircle}>
                <Text style={styles.iconText}>✓</Text>
              </View>
              <Text style={styles.statValue}>{stats?.completedHabits || 0}</Text>
              <Text style={styles.statLabel}>Tasks Completed</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Bottom Row: CO2 Saved - Full Width */}
        <View style={styles.bottomRow}>
          <LinearGradient
            colors={['#e9dcc3', '#ceb7a3', '#b39283']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.statCardWide}
          >
            <View style={styles.wideContent}>
              <View style={styles.iconCircleLarge}>
                <Text style={styles.iconTextLarge}>🌍</Text>
              </View>
              <View style={styles.wideTextContainer}>
                <Text style={styles.statValueLarge}>{stats?.carbonSaved?.toFixed(2) || '0.00'} kg</Text>
                <Text style={styles.statLabelLarge}>CO₂ Emissions Saved</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default EcoStats;