import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function TasksHeader() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Do your daily task and earn Eco Points!</Text>
      <Text style={styles.points}>Eco Points: 1500</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#255938',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#F5EFE6',
    textAlign: 'center',
    marginBottom: 10,
  },
  points: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F5EFE6',
    textAlign: 'left',
  },
});
