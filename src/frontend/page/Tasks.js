import React, { useState } from 'react';
import { StyleSheet, StatusBar, View } from 'react-native';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TasksHeader from '../page_assets/Tasks/TasksHeader';
import TasksList from '../page_assets/Tasks/TasksList';
import RedeemButton from '../page_assets/Tasks/RedeemButton';
import NavBar from '../page_assets/Common/NavBar';

export default function Tasks() {
  const scrollY = new Animated.Value(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTaskCompleted = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />

      {/* Background Blobs */}
      <View style={styles.backgroundBlobTop} />
      <View style={styles.backgroundBlobBottom} />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <Animated.ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 90 }]}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        >
          <TasksHeader key={refreshKey} />
          <RedeemButton />
          <TasksList onTaskCompleted={handleTaskCompleted} />
          <View style={{ height: 80 }} />
        </Animated.ScrollView>

        <NavBar scrollY={scrollY} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5EFE6',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  backgroundBlobTop: {
    position: 'absolute',
    top: -100,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#DDE6DE',
    opacity: 0.4,
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -80,
    left: -60,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#C5D9D0',
    opacity: 0.3,
  },
});
