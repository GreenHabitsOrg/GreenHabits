import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import PagerView from 'react-native-pager-view';

import Home from '../page/Home';
import Friends from '../page/Friends';
import Tasks from '../page/Tasks';
import Stats from '../page/Stats';
import Profile from '../page/Profile';

const SCREEN_WIDTH = Dimensions.get('window').width;

// Define the page order for swiping
const PAGES = [
  { name: 'Home', component: Home },
  { name: 'Friends', component: Friends },
  { name: 'Tasks', component: Tasks },
  { name: 'Stats', component: Stats },
  { name: 'Profile', component: Profile },
];

export default function SwipeableNavigator({ pagerRef, currentPage, onPageChange }) {
  
  // Handle swipe navigation
  const handlePageSelected = (e) => {
    const newIndex = e.nativeEvent.position;
    onPageChange(newIndex);
  };

  return (
    <PagerView
      ref={pagerRef}
      style={styles.pagerView}
      initialPage={0}
      onPageSelected={handlePageSelected}
      overdrag={false}
    >
      {PAGES.map((page) => (
        <View key={page.name} style={styles.page}>
          <page.component />
        </View>
      ))}
    </PagerView>
  );
}

const styles = StyleSheet.create({
  pagerView: {
    flex: 1,
    width: SCREEN_WIDTH,
  },
  page: {
    flex: 1,
    width: SCREEN_WIDTH,
  },
});
