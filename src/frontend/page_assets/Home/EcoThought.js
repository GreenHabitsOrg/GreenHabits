import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const EcoThought = ({ containerImage = null }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Today’s Eco Thought</Text>

      {containerImage ? (
        <View style={styles.imageWrapper}>
          <Image source={containerImage} style={styles.containerImageBg} resizeMode="cover" />
          <View style={styles.quoteOverlay}>
            <Text style={styles.quoteText}>
              “Nature does not hurry, yet everything is accomplished.”
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>
            “Nature does not hurry, yet everything is accomplished.”
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: 20,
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
  ,
  imageWrapper: {
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 6,
    justifyContent: 'center',
  },
  containerImageBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.3,
  },
  quoteOverlay: {
    padding: 16,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  }
});

export default EcoThought;