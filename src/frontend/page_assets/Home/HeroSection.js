import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const HeroSection = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Build Sustainable Habits</Text>
      <Text style={styles.description}>
        Track your eco-friendly actions and make sustainability a part of your lifestyle. 
        Every small effort counts — together, we make a greener world!
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    marginTop: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1b3a28',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#4a6356',
    lineHeight: 24,
  }
});

export default HeroSection;