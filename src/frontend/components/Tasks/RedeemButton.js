import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import styles from './Styles/RedeemButtonStyles';

export default function RedeemButton() {
  const navigation = useNavigation();

  const handleRedeem = () => {
    navigation.navigate('Redeem');
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>

        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🎁</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>Ready to redeem?</Text>
          <Text style={styles.subtitle}>Exchange your Eco Points for amazing rewards</Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && { opacity: 0.80, transform: [{ scale: 0.96 }] },
          ]}
          onPress={handleRedeem}
        >
          <Text style={styles.buttonText}>View</Text>
        </Pressable>

      </View>
    </View>
  );
}
