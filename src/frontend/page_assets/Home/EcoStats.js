import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

const EcoStats = () => {
  const navigation = useNavigation();

  const stats = [
    { value: '42', label: 'Tasks', color: '#255938' },
    { value: '1.6k', label: 'Points', color: '#6d4a3a' },
    { value: '5', label: 'Rewards', color: '#255938' },
    { value: '10kg', label: 'CO₂', color: '#6d4a3a' },
  ];

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={() => navigation.navigate('Stats')}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Mini Eco Stats</Text>
        <Text style={styles.subtitle}>Tap to see details →</Text>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statBox}>
            <LinearGradient
              colors={index % 2 === 0 ? ['#e9dcc3', '#ceb7a3'] : ['#ceb7a3', '#b39283']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statCard}
            >
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </LinearGradient>
          </View>
        ))}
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  statBox: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  statCard: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 2,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 13,
    color: '#255938',
    fontWeight: '600',
    opacity: 0.7,
  },
});

export default EcoStats;