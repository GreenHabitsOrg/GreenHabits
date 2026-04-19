import React from 'react';
import { View, Text, Image } from 'react-native';
import styles from './Styles/HomeHeaderStyles';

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

export default HomeHeader;