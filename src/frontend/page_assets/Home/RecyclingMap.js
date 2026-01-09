import React from 'react';
import { View, Text, StyleSheet, Image, Platform } from 'react-native';

// Optional: if `react-native-maps` is installed, developer can replace the placeholder
// code below with a real MapView. For now we accept an optional `mapImage` prop
// or show the placeholder with instructions.
const RecyclingMap = ({ mapImage = null }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recycling Map</Text>

      <View style={styles.mapContainer}>
        {mapImage ? (
          <Image source={mapImage} style={styles.mapImage} resizeMode="cover" />
        ) : (
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapText}>Map View Placeholder</Text>
            <Text style={styles.locationText}>Pittsburg - Antioch - Brentwood</Text>
            <Text style={styles.hintText}>
              To enable a real map, install `react-native-maps` and replace this
              placeholder with a MapView component.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 24,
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
  ,
  hintText: {
    color: '#2b6cb0',
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  mapImage: {
    width: '100%',
    height: '100%',
  }
});

export default RecyclingMap;