import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

export default function Splash() {
  return (
    <View style={styles.container}>
      <View style={styles.topLogo}>
        <Text style={styles.title}>GreenHabits</Text>
        <Text style={styles.subtitle}>Small actions. Big impact.</Text>
      </View>

      <View style={styles.bottomBarContainer} pointerEvents="none">
        <View style={styles.bottomBar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5EFE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topLogo: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#255938',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: '#6B7A6B',
  },
  bottomBarContainer: {
    position: 'absolute',
    bottom: 18,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bottomBar: {
    width: 120,
    height: 6,
    backgroundColor: '#0b0b0b',
    borderRadius: 4,
  },
});