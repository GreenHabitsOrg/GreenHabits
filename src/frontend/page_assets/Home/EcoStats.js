import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'; // 1. Importa TouchableOpacity
import { useNavigation } from '@react-navigation/native'; // 2. Importa hook-ul de navigare

const StatItem = ({ number, label }) => (
  <View style={styles.statItem}>
    <View style={styles.circle}>
      <Text style={styles.number}>{number}</Text>
    </View>
    <Text style={styles.label}>{label}</Text>
  </View>
);

const EcoStats = () => {
  const navigation = useNavigation(); // 3. Initializam navigarea

  return (
    // 4. Schimbam View-ul principal in TouchableOpacity si adaugam onPress
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate('Stats')}
      activeOpacity={0.9} // Efect vizual subtil la apasare
    >
      {/* Adaugam un mic text sau iconita ca sa stie userul ca poate da click (Optional) */}
      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
         <Text style={styles.cardTitle}>Check your Eco Stats!</Text>
         <Text style={{color: '#255938', fontSize: 20}}>→</Text>
      </View>

      <View style={styles.statsRow}>
        <StatItem number="42" label="Habits Completed" />
        <StatItem number="1600" label="Eco Points" />
        <StatItem number="5" label="Redeemed Rewards" />
        <StatItem number="10" label="CO₂ Saved (kg)" />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#DDE6DE', 
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#255938',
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
    backgroundColor: '#C5D9D0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  number: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#255938',
  },
  label: {
    fontSize: 12,
    color: '#255938',
    textAlign: 'center',
  }
});

export default EcoStats;