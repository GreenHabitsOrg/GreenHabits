import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const RecyclingMap = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recycling Map</Text>
      
      <View style={styles.mapContainer}>
        {/* Aici poți pune o imagine reală cu o hartă din assets sau un URL */}
        {/* Deocamdată folosim un View colorat ca placeholder */}
        <View style={styles.mapPlaceholder}>
            <Text style={styles.mapText}>Map View Placeholder</Text>
            <Text style={styles.locationText}>Pittsburg - Antioch - Brentwood</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1b3a28',
    marginBottom: 10,
  },
  mapContainer: {
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#dceefb', // Culoarea albastră a apei din hartă
    elevation: 3, // Umbră Android
    shadowColor: '#000', // Umbră iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e3f2fd', 
    borderWidth: 1,
    borderColor: '#bbdefb'
  },
  mapText: {
    color: '#1565c0',
    fontWeight: 'bold',
  },
  locationText: {
    color: '#555',
    fontSize: 12,
    marginTop: 5,
  }
});

export default RecyclingMap;