import React from 'react';
import { Platform, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import styles from '../components/Common/Styles/SwipeableNavigatorStyles';

import Home from '../page/Home';
import Friends from '../page/Friends';
import Tasks from '../page/Tasks';
import Stats from '../page/Stats';
import Profile from '../page/Profile';

// Define the page order for swiping
const PAGES = [
  { name: 'Home', component: Home },
  { name: 'Friends', component: Friends },
  { name: 'Tasks', component: Tasks },
  { name: 'Stats', component: Stats },
  { name: 'Profile', component: Profile },
];

export default function SwipeableNavigator({ pagerRef, currentPage, onPageChange }) {
  const disablePagerOnAndroid = Platform.OS === 'android';

  if (disablePagerOnAndroid) {
    const CurrentPageComponent = PAGES[currentPage]?.component || Home;

    return (
      <View style={styles.pagerView}>
        <View style={styles.page}>
          <CurrentPageComponent />
        </View>
      </View>
    );
  }
  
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
