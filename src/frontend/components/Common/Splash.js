import React from 'react';
import { View, Text, Image } from 'react-native';
import styles from './Styles/SplashStyles';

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
