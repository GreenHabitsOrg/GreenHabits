import React from 'react';
import { StyleSheet, StatusBar, View } from 'react-native';
import { Animated } from 'react-native';

import TasksHeader from '../page_assets/Tasks/TasksHeader';
import TasksList from '../page_assets/Tasks/TasksList';
import RedeemButton from '../page_assets/Tasks/RedeemButton';
import NavBar from '../page_assets/Common/NavBar';

export default function Tasks() {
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
        <TasksHeader />
        <TasksList />
        <RedeemButton />
        <View style={{ height: 80 }} />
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
  scrollContent: {
    paddingBottom: 20,
  },
});
