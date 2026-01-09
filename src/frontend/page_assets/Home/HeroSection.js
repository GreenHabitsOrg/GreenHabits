import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const HeroSection = ({ bannerSource = null }) => {
  if (!bannerSource) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Build Sustainable Habits</Text>
        <Text style={styles.description}>
          Track your eco-friendly actions and make sustainability a part of your lifestyle. 
          Every small effort counts — together, we make a greener world!
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.withImageContainer]}>
      <Image source={bannerSource} style={styles.backgroundImage} resizeMode="cover" />

      <View style={styles.overlayContent}>
        <Text style={styles.titleOverlay}>Build Sustainable Habits</Text>
        <Text style={styles.descriptionOverlay}>
          Track your eco-friendly actions and make sustainability a part of your lifestyle. 
          Every small effort counts — together, we make a greener world!
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    marginTop: 24,
    marginBottom: 18,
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
  },

  withImageContainer: {
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    padding: 0,
    justifyContent: 'center',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.3,
  },
  overlayContent: {
    padding: 20,
    zIndex: 1,
  },
  titleOverlay: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1b3a28',
    marginBottom: 8,
  },
  descriptionOverlay: {
    fontSize: 14,
    color: '#1b3a28',
    lineHeight: 20,
  }
});

export default HeroSection;