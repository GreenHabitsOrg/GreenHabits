import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';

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
        
        <Pressable style={styles.button} onPress={handleRedeem}>
          <Text style={styles.buttonText}>View</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(179, 146, 131, 0.35)',
    borderWidth: 1.5,
    borderColor: 'rgba(179, 146, 131, 0.5)',
    borderRadius: 16,
    padding: 14,
    overflow: 'hidden',
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#255938',
    marginBottom: 2,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 11,
    color: '#5c7a65',
    fontWeight: '400',
    lineHeight: 16,
  },
  button: {
    backgroundColor: '#B39283',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#B39283',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonText: {
    color: '#F5EFE6',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
