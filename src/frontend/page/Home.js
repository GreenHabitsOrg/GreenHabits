import React from 'react';
import { StyleSheet, StatusBar, View } from 'react-native';
import { Animated } from 'react-native';

import HomeHeader from '../page_assets/Home/HomeHeader';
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

      <Animated.ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 90 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
          <HomeHeader logoSource={headerImg} />
          <HeroSection bannerSource={heroBanner} />
          <EcoStats />
          <EcoThought containerImage={ecoThoughtImg} />
          <RecyclingMap /* mapImage={mapImg} */ />
        <Leaderboard />
        <View style={{ height: 80 }} />
      </Animated.ScrollView>

      <NavBar scrollY={scrollY} />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6', // <--- Culoarea "Fundal"
  },
  scrollContent: {
    flexGrow: 1,
  },
});