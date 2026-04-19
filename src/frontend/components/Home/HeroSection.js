import React, { useRef, useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import styles, { getMessageIconSpinStyle } from './Styles/HeroSectionStyles';

const HeroSection = ({ bannerSource = null }) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startRotation = () => {
      rotateAnim.setValue(0);
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        })
      ).start();
    };
    startRotation();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#2D7A52', '#1f5c3b']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientCard}
      >
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        
        <View style={styles.content}>
          <View style={styles.topSection}>
            <Text style={styles.greeting}>Welcome back! 👋</Text>
            <Text style={styles.title}>Ready to make{"\n"}a difference today?</Text>
          </View>
          
          <View style={styles.messageBox}>
            <Animated.Text style={[styles.messageIcon, getMessageIconSpinStyle(spin)]}>
              🌍
            </Animated.Text>
            <View style={styles.messageContent}>
              <Text style={styles.messageTitle}>Your Impact Matters</Text>
              <Text style={styles.messageText}>Every eco-friendly action brings us closer to a sustainable future</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default HeroSection;