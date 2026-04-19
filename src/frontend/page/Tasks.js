import React, { useState } from 'react';
import { StatusBar, View } from 'react-native';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TasksHeader from '../components/Tasks/TasksHeader';
import TasksList from '../components/Tasks/TasksList';
import RedeemButton from '../components/Tasks/RedeemButton';
import styles from '../components/Tasks/Styles/TasksPageStyles';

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

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <Animated.ScrollView
          contentContainerStyle={[styles.scrollContent, styles.scrollContentExtraBottom]}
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
          <View style={styles.bottomSpacer} />
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}
