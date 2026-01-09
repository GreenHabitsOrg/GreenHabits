import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const HomeHeader = () => {
  return (
    <View style={styles.headerContainer}>
      <View style={styles.logoRow}>
        <Text style={styles.logoText}>GREEN HABITS</Text>
      </View>
      <Text style={styles.slogan}>Track your eco-friendly habits daily!</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#255938', // <--- Culoarea "DarkGreen"
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  logoText: {
    color: '#fff', // Text alb pe fundal verde închis
    fontSize: 24,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  slogan: {
    color: '#DDE6DE', // Folosim BigBox (verde deschis) pentru text secundar ca să fie lizibil
    fontSize: 14,
    marginTop: 5,
  }
});

export default HomeHeader;