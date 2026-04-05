import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthContext } from '../../../context/AuthContext';
import { userService } from '../../../api/User/userService';

const EcoStats = () => {
  const navigation = useNavigation();
  const { user } = useAuthContext();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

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
      onPress={() => navigation.navigate('Stats')}
      activeOpacity={0.8}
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

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  header: {
    marginBottom: 12,
    marginTop: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#255938',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#6d4a3a',
    fontWeight: '600',
  },
  statsLayout: {
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },
  topLeftBox: {
    flex: 1,
  },
  topRightBox: {
    flex: 1,
  },
  bottomRow: {
    width: '100%',
  },
  statCard: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  statCardWide: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    minHeight: 100,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(37, 89, 56, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconText: {
    fontSize: 18,
  },
  iconCircleLarge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(37, 89, 56, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTextLarge: {
    fontSize: 26,
  },
  statValue: {
    fontSize: 36,
    fontWeight: '900',
    color: '#255938',
    marginBottom: 4,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 12,
    color: '#255938',
    fontWeight: '600',
    opacity: 0.7,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  wideContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  wideTextContainer: {
    flex: 1,
  },
  statValueLarge: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1b4332',
    marginBottom: 4,
    letterSpacing: -1,
  },
  statLabelLarge: {
    fontSize: 13,
    color: '#1b4332',
    fontWeight: '700',
    opacity: 0.8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default EcoStats;