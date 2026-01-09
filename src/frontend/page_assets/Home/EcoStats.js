import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const StatItem = ({ number, label }) => (
  <View style={styles.statItem}>
    <View style={styles.circle}>
      <Text style={styles.number}>{number}</Text>
    </View>
    <Text style={styles.label}>{label}</Text>
  </View>
);

const EcoStats = () => {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Check your Eco Stats!</Text>
      <View style={styles.statsRow}>
        <StatItem number="42" label="Habits Completed" />
        <StatItem number="1600" label="Eco Points" />
        <StatItem number="5" label="Redeemed Rewards" />
        <StatItem number="10" label="CO₂ Saved (kg)" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#DDE6DE', // <--- Culoarea "BigBox"
    marginHorizontal: 20,
    marginTop: 26,
    marginBottom: 26,
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#255938', // DarkGreen pentru contrast
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '45%',
    alignItems: 'center',
    marginBottom: 20,
  },
  circle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#C5D9D0', // <--- Culoarea "SmallBox"
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  number: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#255938', // DarkGreen
  },
  label: {
    fontSize: 12,
    color: '#255938',
    textAlign: 'center',
  }
});

export default EcoStats;