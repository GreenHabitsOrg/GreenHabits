import React from 'react';
import { StyleSheet, StatusBar, View, Text, Image } from 'react-native';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import HeroSection from '../page_assets/Home/HeroSection';
import RecyclingMap from '../page_assets/Home/RecyclingMap';
import Leaderboard from '../page_assets/Home/Leaderboard';
import EcoStats from '../page_assets/Home/EcoStats';
import EcoThought from '../page_assets/Home/EcoThought';
import NavBar from '../page_assets/Common/NavBar';

import headerImg from '../page_assets/Home/assets/logo.png';
import heroBanner from '../page_assets/Home/assets/green_leafs.png';
import ecoThoughtImg from '../page_assets/Home/assets/red_leafs.png';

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
              <Image source={headerImg} style={styles.logo} resizeMode="contain" />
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
          <HeroSection bannerSource={heroBanner} />
          <EcoStats />
          <EcoThought containerImage={ecoThoughtImg} />
          <RecyclingMap />
          <Leaderboard />
      </Animated.ScrollView>

      <NavBar scrollY={scrollY} />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
  },
  headerContainer: {
    backgroundColor: '#255938',
    paddingBottom: 30,
    position: 'relative',
    overflow: 'visible',
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingVertical: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoSection: {
    flex: 0.4,
    marginTop: -24,
  },
  logo: {
    height: 138,
    width: 198,
  },
  textSection: {
    flex: 0.6,
    paddingLeft: 20,
    alignItems: 'flex-end',
    marginTop: -24,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#C5D9D0',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F5EFE6',
    lineHeight: 22,
    marginTop: 2,
  },
  headerAccent: {
    fontSize: 16,
    fontWeight: '700',
    color: '#e9dcc3',
    marginTop: 4,
  },
  decorativeElements: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    zIndex: 1,
  },
  circle1: {
    position: 'absolute',
    top: -30,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(197, 217, 208, 0.08)',
  },
  circle2: {
    position: 'absolute',
    bottom: -20,
    left: -30,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(233, 220, 195, 0.1)',
  },
  waveTransition: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 2,
  },
  wave1: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: '#F5EFE6',
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
  },
  wave2: {
    position: 'absolute',
    bottom: 15,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: 'rgba(197, 217, 208, 0.3)',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
  },
  scrollView: {
    marginTop: -30,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 24,
  },
});