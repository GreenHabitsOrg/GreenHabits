import React from 'react';
import { StatusBar, View, Text, Image } from 'react-native';
import { Animated } from 'react-native';
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HeroSection from '../components/Home/HeroSection';
import RecyclingMap from '../components/Home/RecyclingMap';
import Leaderboard from '../components/Home/Leaderboard';
import EcoStats from '../components/Home/EcoStats';
import EcoThought from '../components/Home/EcoThought';
import styles from '../components/Home/Styles/HomePageStyles';

export default function Home() {
  const scrollY = new Animated.Value(0);
  const shouldRenderMap = Platform.OS !== 'android';

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#255938" />
      
      {/* Modern Header */}
      <View style={styles.headerContainer}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View style={styles.logoSection}>
              <Image source={require('../components/Home/assets/logo.png')} style={styles.logo} resizeMode="contain" />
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
        contentContainerStyle={[styles.scrollContent, styles.scrollContentWithBottomPadding]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
          <HeroSection bannerSource={require('../components/Home/assets/green_leafs.png')} />
          <EcoStats />
          <EcoThought containerImage={require('../components/Home/assets/red_leafs.png')} />
          {shouldRenderMap ? <RecyclingMap /> : null}
          <Leaderboard />
      </Animated.ScrollView>
    </View>
  );
}