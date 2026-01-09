import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const EcoThought = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Today’s Eco Thought</Text>
      <View style={styles.quoteCard}>
        <Text style={styles.quoteText}>
          “Nature does not hurry, yet everything is accomplished.”
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#255938', // DarkGreen
    marginBottom: 10,
  },
  quoteCard: {
    backgroundColor: '#C5D9D0', // <--- Culoarea "SmallBox"
    padding: 20,
    borderRadius: 15,
    borderLeftWidth: 5,
    borderLeftColor: '#B39283', // <--- Culoarea "Earth" pentru accent
  },
  quoteText: {
    fontStyle: 'italic',
    color: '#255938',
    fontSize: 16,
    textAlign: 'center',
  }
});

export default EcoThought;