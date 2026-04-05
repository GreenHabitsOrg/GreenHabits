import React from 'react';
import { StatusBar, View, Text, Image } from 'react-native';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import HeroSection from '../page_assets/Home/HeroSection';
import RecyclingMap from '../page_assets/Home/RecyclingMap';
import Leaderboard from '../page_assets/Home/Leaderboard';
import EcoStats from '../page_assets/Home/EcoStats';
import EcoThought from '../page_assets/Home/EcoThought';
import styles from '../page_assets/Home/HomeStyles';

export default function Home() {
  const scrollY = new Animated.Value(0);

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#255938" />
      
      {/* Modern Header */}
      <View style={styles.headerContainer}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View style={styles.logoSection}>
              <Image source={require('../page_assets/Home/assets/logo.png')} style={styles.logo} resizeMode="contain" />
            </View>
            
            <View style={styles.textSection}>
              <Text style={styles.headerTitle}>Track your</Text>
              <Text style={styles.headerSubtitle}>eco-friendly habits</Text>
              <Text style={styles.headerAccent}>daily! 🌱</Text>
            </View>
          </View>
        </SafeAreaView>
        
        <View style={styles.decorativeElements}>
          <View style={styles.circle1} />
          <View style={styles.circle2} />
        </View>
        
        {/* Wave Transition */}
        <View style={styles.waveTransition}>
          <View style={styles.wave1} />
          <View style={styles.wave2} />
        </View>
      </View>

      <Animated.ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
          <HeroSection bannerSource={require('../page_assets/Home/assets/green_leafs.png')} />
          <EcoStats />
          <EcoThought containerImage={require('../page_assets/Home/assets/red_leafs.png')} />
          <RecyclingMap />
          <Leaderboard />
      </Animated.ScrollView>
    </View>
  );
}
