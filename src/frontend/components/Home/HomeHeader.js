import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const HomeHeader = ({ logoSource = null }) => {
  return (
    <View style={styles.headerContainer}>
      <View style={styles.logoRow}>
        {logoSource ? (
          <Image source={logoSource} style={styles.logoImage} resizeMode="contain" />
        ) : (
          <Text style={styles.logoText}>GREEN HABITS</Text>
        )}
      </View>
      <Text style={styles.slogan}>Track your eco-friendly habits daily!</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#255938', // <--- Culoarea "DarkGreen"
    paddingTop: 30,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  logoText: {
    color: '#fff', // Text alb pe fundal verde închis
    fontSize: 32,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  slogan: {
    color: '#DDE6DE', // Folosim BigBox (verde deschis) pentru text secundar ca să fie lizibil
    fontSize: 16,
    marginTop: 8,
  }
  ,
  logoImage: {
    width: 280,
    height: 68,
  }
});

export default HomeHeader;